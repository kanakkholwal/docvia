#!/usr/bin/env node
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { edgeSummary, newestResults } from "./lib/report.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const dataDir = join(here, "..", "apps/web/src/lib/benchmarks");

const { values: args, positionals } = parseArgs({
	allowPositionals: true,
	options: {
		"allow-dirty": { type: "boolean", default: false },
		help: { type: "boolean", short: "h", default: false },
	},
});

if (args.help) {
	console.log(`Usage: node benchmarks/publish.mjs [results-dir] [--allow-dirty]

Writes the docvia setup numbers from a results folder (default: the newest run) to
apps/web/src/lib/benchmarks/setup.json, which the homepage reads. A run with Cloudflare edge
results (--deploy) also writes edge.json there; a --workers-only run writes only edge.json.`);
	process.exit(0);
}

function refuse(dir, problems) {
	console.error(`publish: refusing ${dir}`);
	for (const p of problems) console.error(`- ${p}`);
	process.exit(1);
}

const dir = positionals[0] ?? newestResults(join(here, "results"));
if (!dir || !existsSync(join(dir, "results.json"))) {
	console.error("publish: no results found; run `pnpm bench` first");
	process.exit(1);
}
const results = JSON.parse(readFileSync(join(dir, "results.json"), "utf8"));
const docvia = results.stacks.filter((s) => s.tool === "docvia");

const workersOnly = results.options.workersOnly;
const problems = [];
if (docvia.length === 0) problems.push("the run has no docvia stacks");
for (const s of docvia) {
	if (s.error) problems.push(`${s.label} failed: ${s.error}`);
	else if (!s.setup?.initMs)
		problems.push(`${s.label} has no docvia init timing`);
}
if (results.edge?.error) problems.push(`edge failed: ${results.edge.error}`);
if (workersOnly && !results.edge) problems.push("the run has no edge results");
for (const s of results.stacks.filter((s) => s.cloudflare?.edge)) {
	const { requests } = s.cloudflare.edge.worker;
	if (requests > 0 && requests < results.edge.rounds) {
		problems.push(
			`${s.label}: Workers Analytics has ${requests} of ${results.edge.rounds} requests`,
		);
	}
}
// Workers-only runs measure no builds, so `--runs` does not apply to them.
if (!workersOnly && results.options.runs < 3) {
	problems.push(
		`only ${results.options.runs} run(s); publishing needs at least 3`,
	);
}
if (results.environment.git.dirty && !args["allow-dirty"]) {
	problems.push(
		"the run was made from uncommitted changes (--allow-dirty overrides)",
	);
}
if (problems.length > 0) refuse(dir, problems);

const published = {
	date: results.startedAt.slice(0, 10),
	source: `benchmarks/results/${results.id}`,
	git: results.environment.git.sha,
	machine: { ...results.environment.machine, node: results.environment.node },
	frameworks: docvia.map((s) => ({
		framework: s.framework,
		version: Object.values(s.versions)[0],
		initMs: Math.round(s.setup.initMs),
		installMs: Math.round(s.setup.initInstallMs ?? 0),
		files: s.setup.initFiles,
	})),
};

const write = (file, data) => {
	const path = join(dataDir, file);
	writeFileSync(path, `${JSON.stringify(data, null, "\t")}\n`);
	console.log(`publish: ${results.id} -> ${path}`);
};
// A Workers-only run sets up only the stacks that deploy, which would drop the others.
if (!workersOnly) write("setup.json", published);
if (results.edge && !results.edge.error)
	write("edge.json", edgeSummary(results));
