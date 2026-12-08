import type { SiteConfig } from "./types";
import type { SiteIssue } from "./validate";

export type * from "./types";
export { isValidSite, type SiteIssue, validateSite } from "./validate";

/**
 * Types a `site` config for `defineConfig({ site })`. Returns its input unchanged; the build
 * validates it and serves it to layouts as `virtual:docvia/site` (Vite) or `docvia/site` (Next.js).
 */
export function defineSite<const S extends SiteConfig>(site: S): S {
	return site;
}

/** One issue per line, errors first, for build output. */
export function formatSiteIssues(issues: readonly SiteIssue[]): string {
	return [...issues]
		.sort((a, b) =>
			a.severity === b.severity ? 0 : a.severity === "error" ? -1 : 1,
		)
		.map(
			(i) => `  ${i.severity === "error" ? "x" : "!"} ${i.path}: ${i.message}`,
		)
		.join("\n");
}
