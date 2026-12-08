import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";

export interface ComponentFiles {
	/** baby-ui item name, or "theme" for the tokens and `cn` every component needs. */
	readonly name: string;
	/** Paths relative to the template's `vendor/` folder. */
	readonly files: readonly string[];
}

export interface ComponentPlan {
	readonly components: readonly ComponentFiles[];
	/** npm packages the copied files import, e.g. `bits-ui`. */
	readonly packages: readonly string[];
}

const IMPORT = /(?:from\s+|import\s*\(\s*|import\s+)["']([^"']+)["']/g;
// Provided by the app's framework, never installed for a component.
const BUILT_IN = /^(svelte|\$app|\$env|\$lib)(\/|$)/;

function resolveRelative(from: string, spec: string): string | undefined {
	const base = join(dirname(from), spec);
	const candidates = [
		base,
		base.replace(/\.js$/, ".ts"),
		`${base}.ts`,
		`${base}.svelte`,
		join(base, "index.ts"),
	];
	return candidates.find((f) => existsSync(f) && statSync(f).isFile());
}

const packageName = (spec: string) =>
	spec.startsWith("@")
		? spec.split("/").slice(0, 2).join("/")
		: (spec.split("/")[0] as string);

/**
 * Each listed component's files: its folder's entry point plus everything it imports inside
 * `vendor/`, in list order, each file once (shared helpers go with the first component using them).
 */
export function resolveComponents(
	vendorDir: string,
	names: readonly string[],
): ComponentPlan {
	const claimed = new Set<string>();
	const packages = new Set<string>();

	function closure(entries: string[]): string[] {
		const out: string[] = [];
		const queue = [...entries];
		while (queue.length > 0) {
			const file = queue.shift() as string;
			if (claimed.has(file)) continue;
			claimed.add(file);
			out.push(relative(vendorDir, file).split("\\").join("/"));
			if (!/\.(ts|svelte)$/.test(file)) continue;
			for (const [, spec] of readFileSync(file, "utf8").matchAll(IMPORT)) {
				if (!spec) continue;
				if (spec.startsWith(".")) {
					const target = resolveRelative(file, spec);
					if (target?.startsWith(vendorDir)) queue.push(target);
				} else if (!BUILT_IN.test(spec)) {
					packages.add(packageName(spec));
				}
			}
		}
		return out;
	}

	const components: ComponentFiles[] = [
		{
			name: "theme",
			files: closure([
				join(vendorDir, "baby-ui.css"),
				join(vendorDir, "cn.ts"),
			]),
		},
	];
	for (const name of names) {
		const entry = join(vendorDir, "ui", name, "index.ts");
		if (!existsSync(entry))
			throw new Error(`component "${name}" is not vendored in ${vendorDir}`);
		components.push({ name, files: closure([entry]) });
	}
	return { components, packages: [...packages].sort() };
}
