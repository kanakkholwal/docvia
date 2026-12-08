import { execSync } from "node:child_process";
import { tmpdir } from "node:os";
import { performance } from "node:perf_hooks";
import { credentials, invocations } from "./cloudflare.mjs";
import { runCapture, waitFor } from "./process.mjs";
import { summarize } from "./stats.mjs";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Worker names are global per account; the run tag keeps parallel CI runners apart. */
export function workerName(stackId, tag) {
	return `dvb-${tag}-${stackId}`.slice(0, 63).replace(/-+$/, "");
}

/** Deploys to workers.dev and keeps the startup time Cloudflare reports, when it does. */
export async function deploy({ cwd, wrangler, args, log }, name) {
	const { ms, output } = await runCapture(
		`${wrangler} deploy --name ${name}${args}`,
		{ cwd, log },
	);
	const url = /https:\/\/[\w.-]+\.workers\.dev/.exec(output)?.[0];
	if (!url) throw new Error("wrangler deploy printed no workers.dev URL");
	const startup = /Worker Startup Time:\s*([\d.]+)\s*ms/.exec(output);
	return {
		name,
		url,
		deployMs: Math.round(ms),
		startupMs: startup ? Number(startup[1]) : null,
	};
}

const pageUrl = (target, i) =>
	`${target.url}${target.docsPath}/section-${i % 10}/page-${i}`;

/**
 * Time to response headers and to the last body byte, from this machine. A network error is
 * retried twice, since one blip should not sink a long run; a wrong answer fails at once.
 */
async function timed(url, i, tries = 3) {
	const t0 = performance.now();
	let res;
	try {
		res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
	} catch (err) {
		if (tries <= 1)
			throw new Error(`${url}: ${err.cause?.message ?? err.message}`);
		await sleep(1000);
		return timed(url, i, tries - 1);
	}
	const ttfb = performance.now() - t0;
	const text = await res.text();
	const total = performance.now() - t0;
	if (res.status !== 200 || !text.includes(`This page ${i} explains`)) {
		throw new Error(`${url} answered ${res.status} without its content`);
	}
	return { ttfb, total, colo: res.headers.get("cf-ray")?.split("-").at(-1) };
}

function shuffle(list) {
	const out = [...list];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

/**
 * Measures deployed Workers side by side: each round requests one page from every Worker in a
 * random order, so network drift hits all stacks alike. Every Worker gets one discarded warm-up.
 * `targets`: `{ id, name, url, docsPath }`. Resolves with per-id results.
 */
export async function measureEdge(targets, { pages, rounds, wrangler }) {
	for (const t of targets) {
		await waitFor(
			() =>
				timed(pageUrl(t, 0), 0).then(
					() => true,
					() => false,
				),
			{ label: `${t.url} to serve docs`, timeoutMs: 3 * 60_000 },
		);
	}
	const creds = credentials(wrangler);
	// Opens a kept-alive connection per Worker, so no measured request pays the TLS handshake.
	for (const t of targets) await timed(pageUrl(t, 0), 0);
	// Clocks here and at Cloudflare differ by a second or so: open the window early, with the
	// warm-ups well before it.
	await sleep(10_000);
	const from = new Date(Date.now() - 5000);
	const samples = Object.fromEntries(
		targets.map((t) => [t.id, { ttfb: [], total: [], colos: new Set() }]),
	);
	for (let r = 0; r < rounds; r++) {
		const i = 1 + ((r * 37) % (pages - 1));
		for (const t of shuffle(targets)) {
			const s = await timed(pageUrl(t, i), i);
			samples[t.id].ttfb.push(s.ttfb);
			samples[t.id].total.push(s.total);
			if (s.colo) samples[t.id].colos.add(s.colo);
		}
	}
	const window = { from, to: new Date(Date.now() + 60_000) };
	// Analytics land 1 to 15 minutes late. Static-asset Workers stay at 0, so once another Worker
	// has all its rounds, a 0 means static; with no SSR Worker at all, only the cap ends the wait.
	// Answers are eventually consistent: a later poll can return fewer rows, so keep the fullest.
	const workers = Object.fromEntries(
		targets.map((t) => [t.id, { requests: 0, errors: 0 }]),
	);
	const deadline = Date.now() + 20 * 60_000;
	for (;;) {
		for (const t of targets) {
			try {
				const w = await invocations(t.name, window, creds);
				if (w.requests > workers[t.id].requests) workers[t.id] = w;
			} catch (err) {
				console.error(
					`analytics poll failed, retrying: ${err.cause?.message ?? err.message}`,
				);
			}
		}
		const counts = targets.map((t) => workers[t.id].requests);
		console.log(
			`analytics: ${targets.map((t, k) => `${t.id} ${counts[k]}/${rounds}`).join(", ")}`,
		);
		const landed = counts.some((n) => n >= rounds);
		const done = landed && counts.every((n) => n === 0 || n >= rounds);
		if (done || Date.now() > deadline) break;
		await sleep(20_000);
	}
	return Object.fromEntries(
		targets.map((t) => {
			const s = samples[t.id];
			const w = workers[t.id];
			return [
				t.id,
				{
					measuredAt: from.toISOString(),
					rounds,
					colos: [...s.colos],
					servedBy: w.requests > 0 ? "worker" : "static assets",
					worker: w,
					ttfb: summarize(s.ttfb),
					total: summarize(s.total),
				},
			];
		}),
	);
}

/** Deletes the benchmark Workers; failures are reported, never thrown, so cleanup always runs. */
export async function deleteWorkers(names, wrangler) {
	for (const name of names) {
		try {
			execSync(`${wrangler} delete --name ${name} --force`, {
				cwd: tmpdir(),
				stdio: "ignore",
			});
			console.log(`deleted Worker ${name}`);
		} catch {
			console.error(
				`could not delete Worker ${name}; remove it in the dashboard`,
			);
		}
	}
}

/**
 * Measures every Worker a run deployed, stores the results on its stacks, then deletes the
 * Workers unless `keep`. Errors are stored on the run so the local numbers still get written.
 */
export async function edgeStage(results, { rounds, wrangler, keep }) {
	const deployed = results.stacks.filter(
		(s) => s.cloudflare?.deployment && !s.cloudflare.deployment.deleted,
	);
	if (deployed.length === 0) return;
	const pages = results.options.pages.at(-1);
	try {
		const measured = await measureEdge(
			deployed.map((s) => ({ id: s.id, ...s.cloudflare.deployment })),
			{ pages, rounds, wrangler },
		);
		for (const s of deployed) s.cloudflare.edge = measured[s.id];
		results.edge = { rounds, pages, measuredAt: new Date().toISOString() };
	} catch (err) {
		results.edge = { error: err instanceof Error ? err.message : String(err) };
	} finally {
		if (!keep) {
			await deleteWorkers(
				deployed.map((s) => s.cloudflare.deployment.name),
				wrangler,
			);
			for (const s of deployed) s.cloudflare.deployment.deleted = true;
		}
	}
}
