import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { type ComponentPlan, resolveComponents } from "./components";
import { importSpecifier, type Project } from "./detect";

export interface PlannedFile {
	/** Absolute destination path. */
	readonly path: string;
	readonly content: string;
	readonly exists: boolean;
}

// `dist/index.js` sits one level below the package root; `src/init/scaffold.ts` two.
const TEMPLATES = ["../templates/", "../../templates/"]
	.map((p) => fileURLToPath(new URL(p, import.meta.url)))
	.find((dir) => existsSync(join(dir, "content"))) as string;

function listFiles(dir: string): string[] {
	return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const path = join(dir, entry.name);
		return entry.isDirectory() ? listFiles(path) : [path];
	});
}

/** Template placeholders: `"~lib/source"` and `"~components/x"` become project imports. */
const PLACEHOLDER = /(["'])~(lib|components)\/([\w-]+)\1/g;

function resolvePlaceholders(
	project: Project,
	dest: string,
	text: string,
): string {
	return text.replace(
		PLACEHOLDER,
		(_, quote: string, kind: string, name: string) => {
			const target = join(project.root, project.srcDir, kind, name);
			const spec = importSpecifier(
				project,
				dest,
				target,
				kind === "lib" ? ".ts" : ".tsx",
			);
			return `${quote}${spec}${quote}`;
		},
	);
}

/** A layout template's `layouts/<id>/meta.json`. */
export interface LayoutTemplateMeta {
	readonly id: string;
	readonly name: string;
	readonly description: string;
	/** UI frameworks it ships for: "svelte" covers SvelteKit. */
	readonly frameworks: readonly string[];
	/** baby-ui components `init` installs into `_template/vendor/`, with what they import. */
	readonly components: readonly string[];
}

/** Framework of an app -> the template implementation it takes. */
const IMPLEMENTATION: Partial<Record<string, string>> = { sveltekit: "svelte" };

/** Every template in `templates/layouts`, read from its meta.json. */
export function layoutTemplates(): LayoutTemplateMeta[] {
	const dir = join(TEMPLATES, "layouts");
	return readdirSync(dir, { withFileTypes: true })
		.filter(
			(d) => d.isDirectory() && existsSync(join(dir, d.name, "meta.json")),
		)
		.map((d) =>
			JSON.parse(readFileSync(join(dir, d.name, "meta.json"), "utf8")),
		);
}

/** Why `template` cannot scaffold this framework, or undefined when it can. */
export function templateProblem(
	template: string,
	framework: string,
): string | undefined {
	const meta = layoutTemplates().find((t) => t.id === template);
	if (!meta) {
		return `Unknown --template "${template}"; available: ${layoutTemplates()
			.map((t) => t.id)
			.join(", ")}.`;
	}
	const impl = IMPLEMENTATION[framework];
	if (!impl || !meta.frameworks.includes(impl)) {
		return `The "${template}" template supports ${meta.frameworks.join(", ")} for now, not ${framework}.`;
	}
	return undefined;
}

const STANDALONE_CONFIG = `import { defineConfig } from "@docvia/cli";

export default defineConfig({ sourceDir: "content/docs" });
`;

/** Every file `docvia init` writes for this project, nothing touched yet. */
export function planFiles(project: Project, template?: string): PlannedFile[] {
	const { root, framework, srcDir, routesDir } = project;
	const entries: Array<[from: string, to: string]> = [];
	const copyTree = (from: string, to: string, skip?: string) => {
		for (const file of listFiles(join(TEMPLATES, from))) {
			if (skip && file.startsWith(join(TEMPLATES, from, skip))) continue;
			entries.push([
				file,
				join(root, to, relative(join(TEMPLATES, from), file)),
			]);
		}
	};

	copyTree("content", "content");
	if (template && framework === "sveltekit") {
		// Template-agnostic routes import the slots from `_template/`; the search API route is shared.
		const slots = join(routesDir, "docs", "_template");
		copyTree("sveltekit-layout/src/lib", join(srcDir, "lib"));
		copyTree("sveltekit-layout/src/routes", routesDir);
		copyTree("sveltekit/src/routes/api", join(routesDir, "api"));
		// Components are their own step: see planComponents.
		copyTree(`layouts/${template}/svelte`, slots, "vendor");
		// The real contract replaces the template's in-repo re-export of it.
		entries.push([
			join(TEMPLATES, "layouts", "svelte", "contract.ts"),
			join(root, slots, "contract.ts"),
		]);
		entries.push([
			join(TEMPLATES, "layouts", template, "docvia.config.ts"),
			join(root, "docvia.config.ts"),
		]);
	} else if (framework !== "standalone") {
		copyTree("shared/lib", join(srcDir, "lib"));
	}
	if (framework === "next" || framework === "tanstack-start") {
		copyTree("react/components", join(srcDir, "components"));
	}
	if (framework === "next") {
		copyTree("next/app", routesDir);
		copyTree("next/components", join(srcDir, "components"));
		entries.push([
			join(TEMPLATES, "docs.css"),
			join(root, routesDir, "docs", "docs.css"),
		]);
	} else if (framework === "tanstack-start") {
		copyTree("tanstack-start/src/routes", routesDir);
		entries.push([
			join(TEMPLATES, "docs.css"),
			join(root, routesDir, "docs", "-docs.css"),
		]);
	} else if (framework === "sveltekit" && !template) {
		copyTree("sveltekit/src/routes", routesDir);
		entries.push([
			join(TEMPLATES, "docs.css"),
			join(root, routesDir, "docs", "docs.css"),
		]);
	}

	// Later entries win, so the contract overrides the re-export copied with the template.
	const unique = [...new Map(entries.map((e) => [e[1], e])).values()];
	const files = unique.map(([from, path]) => ({
		path,
		content: resolvePlaceholders(project, path, readFileSync(from, "utf8")),
		exists: existsSync(path),
	}));
	if (framework === "standalone") {
		const path = join(root, "docvia.config.ts");
		files.push({ path, content: STANDALONE_CONFIG, exists: existsSync(path) });
	}
	return files;
}

export interface PlannedComponent {
	readonly name: string;
	readonly files: PlannedFile[];
}

/** A template's components, as files under `_template/vendor/`, and the packages they import. */
export function planComponents(
	project: Project,
	template: string,
): { components: PlannedComponent[]; packages: ComponentPlan["packages"] } {
	const meta = layoutTemplates().find((t) => t.id === template);
	const vendor = join(TEMPLATES, "layouts", template, "svelte", "vendor");
	const plan = resolveComponents(vendor, meta?.components ?? []);
	const dest = join(
		project.root,
		project.routesDir,
		"docs",
		"_template",
		"vendor",
	);
	return {
		packages: plan.packages,
		components: plan.components.map((c) => ({
			name: c.name,
			files: c.files.map((f) => {
				const path = join(dest, f);
				return {
					path,
					content: readFileSync(join(vendor, f), "utf8"),
					exists: existsSync(path),
				};
			}),
		})),
	};
}
