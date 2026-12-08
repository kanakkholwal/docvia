import {
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { formatKB, formatMs } from "./stats.mjs";

const pad = (n) => String(n).padStart(2, "0");

/** Results folder name in local time, e.g. `2026-10-06_09-14-pm`; a suffix avoids clashes. */
export function createResultsDir(root, date = new Date()) {
	const hours = date.getHours();
	const base = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}_${pad(hours % 12 || 12)}-${pad(date.getMinutes())}-${hours < 12 ? "am" : "pm"}`;
	let name = base;
	for (let n = 2; existsSync(join(root, name)); n++) name = `${base}-${n}`;
	const dir = join(root, name);
	mkdirSync(join(dir, "logs"), { recursive: true });
	return { dir, name };
}

/** Anything beyond the starter's own CLI that a stack needed, so no workaround stays hidden. */
function extraSteps(stack) {
	const steps = [...(stack.adjustments ?? [])];
	if (stack.setup?.approveBuildsMs !== undefined) {
		steps.unshift(
			`pnpm approve-builds (${formatMs(stack.setup.approveBuildsMs)})`,
		);
	}
	return steps.length > 0 ? steps.join("; ") : "none";
}

const cpuMs = (ms) => (ms === undefined ? "n/a" : `${ms} ms`);

function edgeTable(results) {
	if (!results.edge) return [];
	if (results.edge.error) {
		return ["## Cloudflare edge", "", `Failed: ${results.edge.error}`, ""];
	}
	const lines = [
		`## Cloudflare edge (${results.edge.pages} pages, deployed to workers.dev)`,
		"",
		`${results.edge.rounds} rounds; each round requests one docs page from every Worker in random order.`,
		"CPU and wall time are what Cloudflare recorded per Worker invocation (Workers Analytics);",
		"TTFB is from this machine, so compare stacks within the table, not across machines.",
		"",
		"| Stack | Served by | Bundle (gzip) | CPU p50 | CPU p99 | Wall p50 | TTFB p50 | TTFB p95 | Invocations | Colo |",
		"|---|---|---|---|---|---|---|---|---|---|",
	];
	for (const stack of results.stacks) {
		const cf = stack.cloudflare;
		if (!cf?.deployment) continue;
		const e = cf.edge;
		if (!e) {
			lines.push(`| ${stack.label} | not measured |||||||||`);
			continue;
		}
		lines.push(
			`| ${stack.label} | ${e.servedBy} | ${cf.gzipKiB} KiB | ${cpuMs(e.worker.cpuP50)} | ${cpuMs(e.worker.cpuP99)} | ${cpuMs(e.worker.wallP50)} | ${formatMs(e.ttfb.median)} | ${formatMs(e.ttfb.p95)} | ${e.worker.requests}/${e.rounds} | ${e.colos.join(", ")} |`,
		);
	}
	lines.push("");
	return lines;
}

function markdown(results) {
	const { environment: env } = results;
	const lines = [
		`# Benchmark ${results.id}`,
		"",
		`- Machine: ${env.machine.cpu}, ${env.machine.threads} threads, ${env.machine.ramGB} GB RAM, ${env.machine.os}${env.machine.ci ? ` (CI: ${env.machine.ci})` : ""}`,
		`- Node ${env.node}, pnpm ${env.pnpm}, git ${env.git.sha?.slice(0, 7)}${env.git.dirty ? " (dirty)" : ""}`,
		`- Median of ${results.options.runs} runs; logs in \`logs/\``,
		"",
	];
	for (const pages of results.options.workersOnly
		? []
		: results.options.pages) {
		lines.push(
			`## ${pages} pages`,
			"",
			"| Stack | Build | Dev ready | First page | Edit visible | New page | Page HTML (gzip) | Page JS (gzip) | Page CSS (gzip) | Build JS total (gzip) |",
			"|---|---|---|---|---|---|---|---|---|---|",
		);
		for (const stack of results.stacks) {
			const r = stack.sizes?.[pages];
			if (!r) {
				lines.push(
					`| ${stack.label} | ${stack.skipped ? `skipped: ${stack.skipped}` : `failed: ${stack.error ?? "no result"}`} |||||||||`,
				);
				continue;
			}
			lines.push(
				`| ${stack.label} | ${formatMs(r.build.median)} | ${formatMs(r.dev.ready.median)} | ${formatMs(r.dev.firstPage.median)} | ${formatMs(r.dev.edit.median)} | ${formatMs(r.dev.add.median)} | ${formatKB(r.page.htmlGzip)} | ${formatKB(r.page.jsGzip)} | ${formatKB(r.page.cssGzip)} | ${formatKB(r.output.jsGzip)} |`,
			);
		}
		lines.push("");
	}
	const measured = results.stacks.filter((s) => s.cloudflare);
	if (measured.length > 0) {
		lines.push(
			`## Cloudflare Workers (${results.options.pages.at(-1)} pages)`,
			"",
			"Bundle is the Worker script wrangler uploads; prerendered pages ship as static assets and are",
			"not counted. Timings run in workerd via `wrangler dev`: the first request pays module evaluation.",
			"",
			"| Stack | Bundle (gzip) | Fits free 3 MB / paid 10 MB | Cold first request | Warm p50 | Warm p95 |",
			"|---|---|---|---|---|---|",
		);
		for (const stack of measured) {
			const w = stack.cloudflare;
			if (w.skipped || w.error) {
				lines.push(
					`| ${stack.label} | ${w.skipped ? `not measured: ${w.skipped}` : `failed: ${w.error}`} |||||`,
				);
				continue;
			}
			const fits = `${w.fitsFree ? "yes" : "no"} / ${w.fitsPaid ? "yes" : "no"}`;
			lines.push(
				`| ${stack.label} | ${w.gzipKiB} KiB | ${fits} | ${formatMs(w.coldMs)} | ${formatMs(w.warm.median)} | ${formatMs(w.warm.p95)} |`,
			);
		}
		lines.push("");
	}
	lines.push(...edgeTable(results));
	lines.push(
		"## Setup",
		"",
		"| Stack | Create | Install | docvia init (its install) | Files | Extra steps | Versions |",
		"|---|---|---|---|---|---|---|",
	);
	for (const stack of results.stacks) {
		const s = stack.setup ?? {};
		const versions = Object.entries(stack.versions ?? {})
			.map(([k, v]) => `${k}@${v}`)
			.join(", ");
		lines.push(
			`| ${stack.label} | ${formatMs(s.createMs)} | ${formatMs(s.installMs)} | ${s.initMs === undefined ? "n/a" : `${formatMs(s.initMs)} (${formatMs(s.initInstallMs)})`} | ${s.initFiles ?? "n/a"} | ${extraSteps(stack)} | ${versions} |`,
		);
	}
	return `${lines.join("\n")}\n`;
}

/** JSON first, so a bug in the Markdown summary can never cost a run its data. */
export function writeResults(dir, results) {
	writeFileSync(
		join(dir, "results.json"),
		`${JSON.stringify(results, null, "\t")}\n`,
	);
	try {
		writeFileSync(join(dir, "results.md"), markdown(results));
	} catch (err) {
		console.error(`results.md not written: ${err.message}`);
	}
}

/** The results folder under `root` whose run started last. */
export function newestResults(root) {
	if (!existsSync(root)) return undefined;
	// Folder names sort by date but not by am/pm, so order by when each run started.
	return readdirSync(root, { withFileTypes: true })
		.filter(
			(d) => d.isDirectory() && existsSync(join(root, d.name, "results.json")),
		)
		.map((d) => {
			const dir = join(root, d.name);
			const { startedAt } = JSON.parse(
				readFileSync(join(dir, "results.json"), "utf8"),
			);
			return { dir, startedAt };
		})
		.sort((a, b) => a.startedAt.localeCompare(b.startedAt))
		.at(-1)?.dir;
}

/** The edge numbers `verify.mjs --against` compares a fresh run with. */
export function edgeSummary(results) {
	return {
		date: results.edge.measuredAt.slice(0, 10),
		source: `benchmarks/results/${results.id}`,
		git: results.environment.git.sha,
		dirty: results.environment.git.dirty,
		wrangler: results.pins.wrangler,
		compatibilityDate: results.pins.workerdCompatibilityDate,
		pages: results.edge.pages,
		rounds: results.edge.rounds,
		stacks: results.stacks
			.filter((s) => s.cloudflare?.edge)
			.map(({ id, label, tool, framework, versions, cloudflare: cf }) => ({
				id,
				label,
				tool,
				framework,
				versions,
				servedBy: cf.edge.servedBy,
				bundleGzipKiB: cf.gzipKiB,
				invocations: cf.edge.worker.requests,
				cpuP50: cf.edge.worker.cpuP50 ?? null,
				cpuP99: cf.edge.worker.cpuP99 ?? null,
				wallP50: cf.edge.worker.wallP50 ?? null,
				ttfbP50: cf.edge.ttfb.median,
				ttfbP95: cf.edge.ttfb.p95,
				colos: cf.edge.colos,
			})),
	};
}
