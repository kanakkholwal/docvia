#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { edgeSummary, newestResults } from "./lib/report.mjs";
import { summarize } from "./lib/stats.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const publishedEdge = join(here, "..", "apps/web/src/lib/benchmarks/edge.json");

const { values: args, positionals } = parseArgs({
	allowPositionals: true,
	options: {
		against: { type: "string" },
		help: { type: "boolean", short: "h", default: false },
	},
});

if (args.help) {
	console.log(`Usage: node benchmarks/verify.mjs [results-dir] [--against <edge.json>]

1. Recomputes every median, min and p95 in the results folder (default: the newest run) from
   its raw samples, so a hand-edited number fails.
2. For a run with Cloudflare edge results, checks that every docvia vs other-stack comparison
   the published numbers make (default: ${publishedEdge}) holds in this run too.
   CPU time is what Cloudflare measured and must agree; TTFB depends on your network and is
   reported only. Exits non-zero on any mismatch.`);
	process.exit(0);
}

const dir = positionals[0] ?? newestResults(join(here, "results"));
if (!dir || !existsSync(join(dir, "results.json"))) {
	console.error("verify: no results found; run `pnpm bench:edge` first");
	process.exit(1);
}
const results = JSON.parse(readFileSync(join(dir, "results.json"), "utf8"));
const failures = [];

/** Every `summarize()` output in the tree, with its JSON path. */
function* summaries(node, path = "") {
	if (!node || typeof node !== "object") return;
	if (Array.isArray(node.samples) && "median" in node) {
		yield { path, stats: node };
		return;
	}
	for (const [key, value] of Object.entries(node)) {
		yield* summaries(value, `${path}.${key}`);
	}
}

let checked = 0;
for (const { path, stats } of summaries(results.stacks, "stacks")) {
	const again = summarize(stats.samples);
	for (const key of ["median", "min", "p95", "missed"]) {
		if (again[key] !== stats[key]) {
			failures.push(
				`${path}.${key} is ${stats[key]}, samples give ${again[key]}`,
			);
		}
	}
	checked++;
}
console.log(`verify: ${checked} statistics recomputed from raw samples`);

const againstPath = args.against ?? publishedEdge;
if (results.edge && !results.edge.error && existsSync(againstPath)) {
	const published = JSON.parse(readFileSync(againstPath, "utf8"));
	const mine = edgeSummary(results);
	const pick = (summary, id) => summary.stacks.find((s) => s.id === id);
	const rows = [];
	for (const d of published.stacks.filter((s) => s.tool === "docvia")) {
		for (const o of published.stacks.filter((s) => s.tool !== "docvia")) {
			const [md, mo] = [pick(mine, d.id), pick(mine, o.id)];
			if (!md || !mo) continue;
			for (const metric of ["cpuP50", "ttfbP50"]) {
				if (d[metric] === null || o[metric] === null) continue;
				if (md[metric] === null || mo[metric] === null) continue;
				const claim = d[metric] < o[metric];
				const holds = md[metric] < mo[metric] === claim;
				const status = holds ? "ok  " : metric === "cpuP50" ? "FAIL" : "diff";
				rows.push(
					`${status} ${metric.padEnd(7)} ${d.label} vs ${o.label}: published ${d[metric]} vs ${o[metric]}, yours ${md[metric]} vs ${mo[metric]}`,
				);
				if (!holds && metric === "cpuP50") {
					failures.push(`${d.label} vs ${o.label}: CPU p50 order flipped`);
				}
			}
		}
	}
	console.log(
		rows.length > 0
			? `verify: against ${againstPath}\n${rows.join("\n")}`
			: "verify: no stack pair in common with the published edge numbers",
	);
}

if (failures.length > 0) {
	console.error(`verify: ${failures.length} problem(s)`);
	for (const f of failures) console.error(`- ${f}`);
	process.exit(1);
}
console.log("verify: ok");
