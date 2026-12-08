// The docvia Vite plugin serves this module from `site` in docvia.config.
declare module "virtual:docvia/site" {
	import type { SiteConfig } from "@docvia/core/site";
	export const site: SiteConfig | undefined;
	/** SVG markup per `lucide:`/`si:` icon used in the config, resolved at build time. */
	export const icons: Record<string, string>;
	export default site;
}
