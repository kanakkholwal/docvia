#!/usr/bin/env node
import { execSync } from "node:child_process";
import {
	cpSync,
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

// Decision (architecture): templates vendor the baby-ui components they use, so a scaffolded app
// owns every file and needs no registry at init. This pulls them with baby-ui's own CLI into a
// scratch project, then copies them into `layouts/<id>/svelte/vendor/` with relative imports.
const id = process.argv[2];
if (!id) {
	console.error("Usage: node scripts/vendor-baby-ui.mjs <template-id>");
	process.exit(2);
}
const here = dirname(fileURLToPath(import.meta.url));
const layout = join(here, "..", "templates", "layouts", id);
// The template's meta.json lists its components; "tokens" brings the theme they share.
const items = [
	...JSON.parse(readFileSync(join(layout, "meta.json"), "utf8")).components,
	"tokens",
];
const out = join(layout, "svelte", "vendor");
const ALIAS = "#v";

const scratch = mkdtempSync(join(tmpdir(), "docvia-vendor-"));
try {
	mkdirSync(join(scratch, "src", "v"), { recursive: true });
	// `init` only writes the base theme into a stylesheet shaped like a Tailwind entry.
	writeFileSync(
		join(scratch, "src", "v", "tokens.registry.css"),
		`@import "tailwindcss";\n\n:root {\n}\n\n.dark {\n}\n\n@theme inline {\n}\n`,
	);
	writeFileSync(
		join(scratch, "package.json"),
		JSON.stringify({
			name: "vendor",
			private: true,
			type: "module",
			imports: { [`${ALIAS}/*`]: "./src/v/*" },
			devDependencies: {
				svelte: "^5.0.0",
				"@sveltejs/kit": "^3.0.0",
				tailwindcss: "^4.0.0",
			},
		}),
	);
	const cli = (args) =>
		execSync(`pnpm dlx @baby-ui/cli ${args}`, {
			cwd: scratch,
			stdio: ["ignore", "ignore", "inherit"],
			env: { ...process.env, CI: "1" },
		});
	cli("init --css src/v/tokens.registry.css --no-install --force");
	// After init, which writes its own components.json: our aliases point every import at `#v`.
	writeFileSync(
		join(scratch, "components.json"),
		JSON.stringify({
			tailwind: { css: "src/v/tokens.registry.css", baseColor: "neutral" },
			aliases: {
				lib: ALIAS,
				utils: `${ALIAS}/utils`,
				components: `${ALIAS}/components`,
				ui: `${ALIAS}/ui`,
				hooks: `${ALIAS}/hooks`,
			},
			typescript: true,
			registry: "https://shadcn-svelte.com/registry",
		}),
	);
	cli(`add ${items.join(" ")} --no-install --overwrite`);

	rmSync(out, { recursive: true, force: true });
	const from = join(scratch, "src", "v");
	cpSync(from, out, {
		recursive: true,
		filter: (p) => !p.endsWith("tokens.registry.css"),
	});

	// `#v/x` -> a relative import from each file to `vendor/x`.
	const files = (dir) =>
		readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
			e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)],
		);
	for (const file of files(out).filter((f) => /\.(svelte|ts)$/.test(f))) {
		const code = readFileSync(file, "utf8").replace(
			/(["'])#v\/([^"']+)\1/g,
			(_, q, target) => {
				let spec = relative(dirname(file), join(out, target))
					.split("\\")
					.join("/");
				if (!spec.startsWith(".")) spec = `./${spec}`;
				return `${q}${spec}${q}`;
			},
		);
		writeFileSync(file, code);
	}

	writeFileSync(
		join(out, "baby-ui.css"),
		await vendorCss(
			readFileSync(join(from, "tokens.registry.css"), "utf8"),
			items,
		),
	);
	console.log(
		`vendor: ${files(out).length} files -> ${relative(process.cwd(), out)}`,
	);
} finally {
	rmSync(scratch, { recursive: true, force: true });
}

/**
 * baby-ui's tokens keyed to pages that mount the template (`:root:has(.atlas)`), so portaled
 * overlays inherit them and a host app's own tokens stay untouched elsewhere; dark keys on
 * `data-theme`, which the template's toggle sets. Then every item's component CSS.
 */
async function vendorCss(registry, names) {
	const scope = `:root:has(.${id})`;
	const blocks = [];
	let depth = 0;
	let start = 0;
	for (let i = 0; i < registry.length; i++) {
		if (registry[i] === "{") {
			if (depth === 0) start = registry.lastIndexOf("\n", i) + 1;
			depth++;
		} else if (registry[i] === "}" && --depth === 0)
			blocks.push(registry.slice(start, i + 1));
	}
	const tokens = blocks
		.filter((b) =>
			/^(:root|\.dark|@theme inline|@media \(prefers-reduced-motion: reduce\))\s*\{/.test(
				b.trimStart(),
			),
		)
		.map((b) =>
			b
				.replace(/^(\s*):root\s*\{/, `$1${scope} {`)
				.replace(
					/^(\s*)\.dark\s*\{/,
					`$1:root[data-theme="dark"]:has(.${id}) {`,
				)
				.replaceAll(
					/(^|[\s,]):root, \.dark\b/g,
					`$1${scope}, :root[data-theme="dark"]:has(.${id})`,
				)
				.replaceAll(/(^|[\s,]):root\b(?!\[|:has)/g, `$1${scope}`)
				// Emitted, its self-referencing vars (`--font-mono: var(--font-mono)`) break the host's.
				.replace(/^(\s*)@theme inline\s*\{/, "$1@theme reference inline {"),
		);
	const css = [];
	for (const name of names.filter((n) => n !== "tokens")) {
		const item = await (
			await fetch(`https://baby-ui.pages.dev/svelte/r/${name}.json`)
		).json();
		if (item.css) css.push(`/* ${name} */\n${toCss(scoped(item.css, scope))}`);
	}
	return [
		`/* Generated by scripts/vendor-baby-ui.mjs from the baby-ui registry. Do not edit. */`,
		`@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));`,
		...tokens,
		...css,
		"",
	].join("\n\n");
}

/** Each `@layer` body goes under `@scope`, so component classes match only while the template is mounted. */
function scoped(rules, scope) {
	return Object.fromEntries(
		Object.entries(rules).map(([key, value]) =>
			key.startsWith("@layer") && typeof value === "object"
				? [key, { [`@scope (${scope})`]: value }]
				: [key, value],
		),
	);
}

function toCss(rules, indent = "") {
	return Object.entries(rules)
		.map(([key, value]) =>
			typeof value === "object"
				? `${indent}${key} {\n${toCss(value, `${indent}\t`)}${indent}}\n`
				: `${indent}${key}: ${value};\n`,
		)
		.join("");
}
