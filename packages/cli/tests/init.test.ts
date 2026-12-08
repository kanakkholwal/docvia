import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { detectProject, importSpecifier } from "../src/init/detect";
import {
	findTailwindCss,
	patchNextConfig,
	patchTailwindCss,
	patchViteConfig,
} from "../src/init/patch";
import {
	layoutTemplates,
	planComponents,
	planFiles,
	templateProblem,
} from "../src/init/scaffold";

let root: string;

beforeEach(async () => {
	root = await mkdtemp(join(import.meta.dirname, "tmp-"));
});
afterEach(() => rm(root, { recursive: true, force: true }));

const write = async (file: string, text: string) => {
	await mkdir(join(root, file, ".."), { recursive: true });
	await writeFile(join(root, file), text);
};
const pkg = (extra: object) => write("package.json", JSON.stringify(extra));

describe("detectProject", () => {
	it("reads framework, package manager and aliases from the app", async () => {
		await pkg({ dependencies: { next: "16" } });
		await write("pnpm-lock.yaml", "");
		await write(
			"tsconfig.json",
			'{\n  // comment\n  "compilerOptions": { "paths": { "@/*": ["./*"], }, },\n}',
		);
		const project = detectProject(root);
		expect(project.framework).toBe("next");
		expect(project.pm).toBe("pnpm");
		expect(project.routesDir).toBe("app");
		expect(
			importSpecifier(
				project,
				join(root, "app/docs/page.tsx"),
				join(root, "lib/source"),
				".ts",
			),
		).toBe("@/lib/source");
	});

	it("uses package imports with an extension for SvelteKit", async () => {
		await pkg({
			devDependencies: { "@sveltejs/kit": "3" },
			imports: { "#lib/*": "./src/lib/*" },
		});
		const project = detectProject(root);
		expect(project.framework).toBe("sveltekit");
		expect(
			importSpecifier(
				project,
				join(root, "src/routes/docs/+page.ts"),
				join(root, "src/lib/source"),
				".ts",
			),
		).toBe("#lib/source.ts");
	});

	it("uses $lib only on SvelteKit versions that still alias it", async () => {
		const spec = () =>
			importSpecifier(
				detectProject(root),
				join(root, "src/routes/docs/+page.ts"),
				join(root, "src/lib/source"),
				".ts",
			);
		await pkg({ devDependencies: { "@sveltejs/kit": "^2.20.0" } });
		expect(spec()).toBe("$lib/source");
		await pkg({ devDependencies: { "@sveltejs/kit": "^3.0.0" } });
		expect(spec()).toBe("../../lib/source");
	});

	it("falls back to relative imports", async () => {
		await pkg({ dependencies: { "@tanstack/react-start": "1" } });
		const project = detectProject(root);
		expect(
			importSpecifier(
				project,
				join(root, "src/routes/docs/$.tsx"),
				join(root, "src/lib/source"),
				".ts",
			),
		).toBe("../../lib/source");
	});
});

describe("patchViteConfig", () => {
	it("adds docvia() first, matching indentation, quotes and semicolons", async () => {
		await write(
			"vite.config.ts",
			"import { defineConfig } from 'vite'\nimport react from '@vitejs/plugin-react'\n\nexport default defineConfig({\n  plugins: [\n    react(),\n  ],\n})\n",
		);
		const { code } = patchViteConfig(join(root, "vite.config.ts"));
		expect(code).toContain("import { docvia } from '@docvia/build/vite'\n");
		expect(code).toContain("  plugins: [\n    docvia(),\n    react(),");
	});

	it("leaves a config that already uses docvia alone", async () => {
		await write(
			"vite.config.ts",
			'import { docvia } from "@docvia/build/vite";\nexport default { plugins: [docvia()] };\n',
		);
		expect(patchViteConfig(join(root, "vite.config.ts")).code).toBeUndefined();
	});

	it("adds tailwindcss() for a template only when the config lacks it", async () => {
		await write(
			"vite.config.ts",
			'import { docvia } from "@docvia/build/vite";\nexport default { plugins: [docvia()] };\n',
		);
		const file = join(root, "vite.config.ts");
		const { code } = patchViteConfig(file, { tailwind: true });
		expect(code).toContain('import tailwindcss from "@tailwindcss/vite";');
		expect(code).toContain("plugins: [tailwindcss(), docvia()]");
		await write("vite.config.ts", code as string);
		expect(patchViteConfig(file, { tailwind: true }).code).toBeUndefined();
	});

	it("explains a config it cannot patch", async () => {
		await write("vite.config.ts", "export default {};\n");
		expect(() => patchViteConfig(join(root, "vite.config.ts"))).toThrow(
			/plugins/,
		);
	});
});

describe("patchNextConfig", () => {
	it("wraps an ESM default export", async () => {
		await write(
			"next.config.ts",
			'import type { NextConfig } from "next";\n\nconst nextConfig: NextConfig = {};\n\nexport default nextConfig;\n',
		);
		const { code } = patchNextConfig(join(root, "next.config.ts"));
		expect(code).toContain('import { withDocvia } from "@docvia/build/next";');
		expect(code).toContain("export default withDocvia()(nextConfig);");
	});

	it("wraps module.exports", async () => {
		await write(
			"next.config.js",
			"module.exports = { reactStrictMode: true };\n",
		);
		const { code } = patchNextConfig(join(root, "next.config.js"));
		expect(code).toContain(
			'const { withDocvia } = require("@docvia/build/next");',
		);
		expect(code).toContain(
			"module.exports = withDocvia()({ reactStrictMode: true });",
		);
	});
});

describe("planFiles", () => {
	it("places Next files under src/ when the app uses src/app", async () => {
		await pkg({ dependencies: { next: "16" } });
		await mkdir(join(root, "src", "app"), { recursive: true });
		const paths = planFiles(detectProject(root)).map((f) =>
			f.path
				.slice(root.length + 1)
				.split("\\")
				.join("/"),
		);
		expect(paths).toContain("src/lib/source.ts");
		expect(paths).toContain("src/app/docs/[[...slug]]/page.tsx");
		expect(paths).toContain("content/docs/index.md");
	});

	it("resolves template imports and keeps the router-ignored CSS name", async () => {
		await pkg({ dependencies: { "@tanstack/react-start": "1" } });
		const files = planFiles(detectProject(root));
		const route = files.find((f) => f.path.endsWith("route.tsx"));
		expect(route?.content).toContain('from "../../lib/source"');
		expect(route?.content).not.toContain("~lib");
		expect(files.some((f) => f.path.endsWith("-docs.css"))).toBe(true);
	});
});

describe("planFiles with the atlas template", () => {
	const rel = (path: string) =>
		path
			.slice(root.length + 1)
			.split("\\")
			.join("/");

	it("writes template-agnostic routes and the template's slots into _template/", async () => {
		await pkg({ dependencies: { "@sveltejs/kit": "3" } });
		const files = planFiles(detectProject(root), "atlas");
		const paths = files.map((f) => rel(f.path));
		for (const path of [
			"docvia.config.ts",
			"src/lib/source.ts",
			"src/routes/docs/+layout.svelte",
			"src/routes/docs/[...slug]/+page.svelte",
			"src/routes/docs/[...slug]/page.md/+server.ts",
			"src/routes/docs/_template/Layout.svelte",
			"src/routes/docs/_template/Page.svelte",
			"src/routes/docs/_template/Home.svelte",
			"src/routes/docs/_template/parts/Navbar.svelte",
			"src/routes/docs/_template/atlas.css",
			"src/routes/api/search/+server.ts",
			"content/docs/index.md",
		]) {
			expect(paths).toContain(path);
		}
		expect(paths).not.toContain("src/routes/docs/DocsTree.svelte");
		expect(new Set(paths).size).toBe(paths.length);

		const byPath = (end: string) =>
			files.find((f) => rel(f.path).endsWith(end))?.content;
		expect(byPath("_template/contract.ts")).toContain(
			"export interface LayoutProps",
		);
		expect(byPath("src/lib/source.ts")).toContain(
			"navigation: site?.navigation",
		);
		expect(byPath("page.md/+server.ts")).not.toContain("~lib");
	});

	it("leaves components to their own step and installs exactly what the slots import", async () => {
		await pkg({ dependencies: { "@sveltejs/kit": "3" } });
		const project = detectProject(root);
		const paths = planFiles(project, "atlas").map((f) => rel(f.path));
		expect(paths.some((p) => p.includes("_template/vendor/"))).toBe(false);

		const { components, packages } = planComponents(project, "atlas");
		const vendored = new Set(
			components.flatMap((c) => c.files.map((f) => rel(f.path))),
		);
		expect(components[0]?.name).toBe("theme");
		expect(vendored).toContain("src/routes/docs/_template/vendor/baby-ui.css");
		// Every `vendor/ui/<name>` a slot imports must be a listed component.
		const listed = new Set(components.map((c) => c.name));
		for (const path of paths.filter((p) => /_template\/.*\.svelte$/.test(p))) {
			const code =
				planFiles(project, "atlas").find((f) => rel(f.path) === path)
					?.content ?? "";
			for (const [, name] of code.matchAll(/vendor\/ui\/([\w-]+)\//g))
				expect(listed, `${path} imports ${name}`).toContain(name);
		}
		expect(packages).toEqual(
			expect.arrayContaining([
				"bits-ui",
				"clsx",
				"tailwind-merge",
				"tailwind-variants",
			]),
		);
		expect(packages).not.toContain("svelte");
	});

	it("lists templates from their meta.json and explains unsupported frameworks", () => {
		expect(layoutTemplates().map((t) => t.id)).toContain("atlas");
		expect(templateProblem("atlas", "sveltekit")).toBeUndefined();
		expect(templateProblem("atlas", "next")).toMatch(/supports svelte for now/);
		expect(templateProblem("nope", "sveltekit")).toMatch(
			/Unknown --template "nope"/,
		);
	});
});

describe("patchTailwindCss", () => {
	it("excludes the content directory from Tailwind's scan", async () => {
		await write(
			"app/globals.css",
			'@import "tailwindcss";\n\n:root { color: red; }\n',
		);
		const css = findTailwindCss(root, ["app", "src"]);
		expect(css).toBe(join(root, "app", "globals.css"));
		const { code } = patchTailwindCss(css as string, join(root, "content"));
		expect(code).toBe(
			'@import "tailwindcss";\n@source not "../content";\n\n:root { color: red; }\n',
		);
	});

	it("ignores stylesheets without Tailwind v4", async () => {
		await write("src/app.css", "body { margin: 0; }\n");
		expect(findTailwindCss(root, ["src"])).toBeUndefined();
	});
});
