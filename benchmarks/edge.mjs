#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { deleteWorkers, edgeStage } from "./lib/edge.mjs";
import { newestResults, writeResults } from "./lib/report.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const { values: args, positionals } = parseArgs({
	allowPositionals: true,
	options: {
		rounds: { type: "string", default: "50" },
		"keep-workers": { type: "boolean", default: false },
		"delete-only": { type: "boolean", default: false },
		help: { type: "boolean", short: "h", default: false },
	},
});

if (args.help) {
	console.log(`Usage: node benchmarks/edge.mjs [results-dir] [options]

Measures the Workers a \`run.mjs --deploy --keep-workers\` run (or a merge of several) left on
workers.dev, writes the results into that folder, then deletes the Workers.

  --rounds <n>      Requests per Worker, interleaved across Workers (default: 50)
  --keep-workers    Do not delete the Workers afterwards
  --delete-only     Only delete the Workers the results folder lists`);
	process.exit(0);
}

const dir = positionals[0] ?? newestResults(join(here, "results"));
if (!dir || !existsSync(join(dir, "results.json"))) {
	console.error("edge: no results found");
	process.exit(1);
}
const results = JSON.parse(readFileSync(join(dir, "results.json"), "utf8"));
const wrangler = `npx --yes wrangler@${results.pins.wrangler}`;

if (args["delete-only"]) {
	const live = results.stacks
		.map((s) => s.cloudflare?.deployment)
		.filter((d) => d && !d.deleted);
	await deleteWorkers(
		live.map((d) => d.name),
		wrangler,
	);
	for (const d of live) d.deleted = true;
} else {
	await edgeStage(results, {
		rounds: Number(args.rounds),
		wrangler,
		keep: args["keep-workers"],
	});
}
writeResults(dir, results);
console.log(`edge: ${dir}`);
if (results.edge?.error) {
	console.error(`edge: ${results.edge.error}`);
	process.exitCode = 1;
}
