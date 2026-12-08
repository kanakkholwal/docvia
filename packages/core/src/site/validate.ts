import type { SiteConfig } from "./types";

export interface SiteIssue {
	/** Where in the config, e.g. `navigation.tabs[0].groups[1].pages[2]`. */
	readonly path: string;
	readonly message: string;
	/** Errors fail the build; warnings (unknown keys, duplicate pages) are reported only. */
	readonly severity: "error" | "warning";
}

type Rec = Record<string, unknown>;

const HREF = /^(\/|#|https?:\/\/|mailto:)/;
const COLOR =
	/^(#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})|(oklch|oklab|lch|lab|rgba?|hsla?|color)\(.+\))$/i;
const ICON = /^((lucide|si):[a-z0-9-]+|\/|\.\.?\/|https?:\/\/)/;
const SOCIALS = [
	"github",
	"x",
	"discord",
	"linkedin",
	"youtube",
	"slack",
	"bluesky",
	"mastodon",
	"website",
];
const CONTEXTUAL = ["copy", "view", "chatgpt", "claude", "perplexity"];

/**
 * Checks a `site` config without a schema library, so it runs anywhere core runs. Returns every
 * issue at once; an empty array, or only warnings, means the config is usable.
 */
export function validateSite(input: unknown): SiteIssue[] {
	const issues: SiteIssue[] = [];
	const error = (path: string, message: string) =>
		issues.push({ path, message, severity: "error" });
	const warn = (path: string, message: string) =>
		issues.push({ path, message, severity: "warning" });
	const at = (path: string, key: string | number) =>
		typeof key === "number" ? `${path}[${key}]` : path ? `${path}.${key}` : key;

	// --- primitives ---

	function plain(value: unknown, path: string): void {
		if (value === null || value === undefined) return;
		const kind = typeof value;
		if (kind === "string" || kind === "boolean") return;
		if (kind === "number") {
			if (!Number.isFinite(value)) error(path, "must be a finite number");
			return;
		}
		if (Array.isArray(value)) {
			value.forEach((v, i) => {
				plain(v, at(path, i));
			});
			return;
		}
		if (isRecord(value)) {
			for (const [k, v] of Object.entries(value)) plain(v, at(path, k));
			return;
		}
		// Functions, Dates, Maps, class instances: none survive the trip to the browser as JSON.
		error(
			path,
			`must be plain data, got ${kind === "object" ? ((value as object).constructor?.name ?? "object") : kind}`,
		);
	}

	function record(
		value: unknown,
		path: string,
		keys: readonly string[],
	): Rec | undefined {
		if (!isRecord(value)) {
			error(path, "must be an object");
			return undefined;
		}
		for (const key of Object.keys(value)) {
			if (!keys.includes(key)) warn(at(path, key), `unknown field "${key}"`);
		}
		return value;
	}

	function text(
		obj: Rec,
		key: string,
		path: string,
		required = false,
	): string | undefined {
		const value = obj[key];
		if (value === undefined) {
			if (required) error(at(path, key), "is required");
			return undefined;
		}
		if (typeof value !== "string" || value.trim() === "") {
			error(at(path, key), "must be a non-empty string");
			return undefined;
		}
		return value;
	}

	function bool(obj: Rec, key: string, path: string): void {
		if (obj[key] !== undefined && typeof obj[key] !== "boolean")
			error(at(path, key), "must be true or false");
	}

	function oneOf(
		obj: Rec,
		key: string,
		values: readonly unknown[],
		path: string,
		required = false,
	): void {
		const value = obj[key];
		if (value === undefined) {
			if (required) error(at(path, key), "is required");
			return;
		}
		if (!values.includes(value)) {
			error(
				at(path, key),
				`must be one of ${values.map((v) => JSON.stringify(v)).join(", ")}`,
			);
		}
	}

	function list(
		obj: Rec,
		key: string,
		path: string,
		required = false,
	): unknown[] | undefined {
		const value = obj[key];
		if (value === undefined) {
			if (required) error(at(path, key), "is required");
			return undefined;
		}
		if (!Array.isArray(value)) {
			error(at(path, key), "must be an array");
			return undefined;
		}
		return value;
	}

	function href(obj: Rec, key: string, path: string, required = false): void {
		const value = text(obj, key, path, required);
		if (value && !HREF.test(value)) {
			error(
				at(path, key),
				`"${value}" must start with "/", "#", "https://" or "mailto:"`,
			);
		}
	}

	function icon(obj: Rec, key: string, path: string): void {
		const value = text(obj, key, path);
		if (value && !ICON.test(value)) {
			error(
				at(path, key),
				`"${value}" must be "lucide:<name>", "si:<brand>", a path or a URL`,
			);
		}
	}

	function link(value: unknown, path: string): void {
		const obj = record(value, path, ["label", "href", "icon"]);
		if (!obj) return;
		text(obj, "label", path, true);
		href(obj, "href", path, true);
		icon(obj, "icon", path);
	}

	// --- navigation ---

	const seen = new Map<string, string>();

	function slug(value: string, path: string): void {
		if (value.startsWith("/") || /\.mdx?$/.test(value)) {
			error(
				path,
				`"${value}" must be a page slug like "guide/install", without a leading "/" or extension`,
			);
			return;
		}
		const first = seen.get(value);
		if (first) warn(path, `"${value}" is already listed at ${first}`);
		else seen.set(value, path);
	}

	function entries(value: unknown[], path: string): void {
		value.forEach((entry, i) => {
			const p = at(path, i);
			if (typeof entry === "string") {
				if (entry.trim() === "") error(p, "must be a non-empty page slug");
				else slug(entry, p);
				return;
			}
			if (isRecord(entry) && "group" in entry) {
				group(entry, p);
				return;
			}
			const page = record(entry, p, ["page", "title", "icon"]);
			if (!page) return;
			const s = text(page, "page", p, true);
			if (s) slug(s, at(p, "page"));
			text(page, "title", p);
			icon(page, "icon", p);
		});
	}

	function group(value: unknown, path: string): void {
		const obj = record(value, path, ["group", "icon", "expanded", "pages"]);
		if (!obj) return;
		text(obj, "group", path, true);
		icon(obj, "icon", path);
		bool(obj, "expanded", path);
		const pages = list(obj, "pages", path, true);
		if (pages) entries(pages, at(path, "pages"));
	}

	function navigation(value: unknown, path: string): void {
		const obj = record(value, path, ["tabs", "groups", "pages"]);
		if (!obj) return;
		list(obj, "tabs", path)?.forEach((tabValue, i) => {
			const p = at(at(path, "tabs"), i);
			const tab = record(tabValue, p, [
				"tab",
				"icon",
				"href",
				"groups",
				"pages",
			]);
			if (!tab) return;
			text(tab, "tab", p, true);
			icon(tab, "icon", p);
			href(tab, "href", p);
			const groups = list(tab, "groups", p);
			const pages = list(tab, "pages", p);
			groups?.forEach((g, j) => {
				group(g, at(at(p, "groups"), j));
			});
			if (pages) entries(pages, at(p, "pages"));
			if (!tab.href && !groups?.length && !pages?.length)
				error(p, 'needs "groups", "pages" or "href"');
		});
		if (Array.isArray(obj.tabs) && obj.tabs.length > 0) {
			for (const key of ["groups", "pages"]) {
				if (obj[key] !== undefined)
					warn(
						at(path, key),
						'is ignored when "tabs" is set; move it into a tab',
					);
			}
		}
		list(obj, "groups", path)?.forEach((g, i) => {
			group(g, at(at(path, "groups"), i));
		});
		const pages = list(obj, "pages", path);
		if (pages) entries(pages, at(path, "pages"));
	}

	// --- sections ---

	function theme(value: unknown, path: string): void {
		const obj = record(value, path, [
			"colors",
			"radius",
			"fonts",
			"appearance",
		]);
		if (!obj) return;
		const colors = record(obj.colors, at(path, "colors"), [
			"primary",
			"light",
			"dark",
		]);
		if (colors) {
			for (const key of ["primary", "light", "dark"]) {
				const c = text(colors, key, at(path, "colors"), key === "primary");
				if (c && !COLOR.test(c))
					error(
						at(at(path, "colors"), key),
						`"${c}" is not a CSS colour (hex, oklch(), rgb(), hsl())`,
					);
			}
		}
		oneOf(obj, "radius", ["none", "sm", "md", "lg"], path);
		if (obj.fonts !== undefined) {
			const fonts = record(obj.fonts, at(path, "fonts"), [
				"heading",
				"body",
				"mono",
			]);
			if (fonts)
				for (const key of ["heading", "body", "mono"])
					text(fonts, key, at(path, "fonts"));
		}
		if (obj.appearance !== undefined) {
			const p = at(path, "appearance");
			const appearance = record(obj.appearance, p, ["default", "strict"]);
			if (appearance) {
				oneOf(appearance, "default", ["system", "light", "dark"], p, true);
				bool(appearance, "strict", p);
			}
		}
	}

	function home(value: unknown, path: string): void {
		const obj = record(value, path, ["hero", "sections"]);
		if (!obj) return;
		if (obj.hero !== undefined) {
			const p = at(path, "hero");
			const hero = record(obj.hero, p, ["title", "description", "decoration"]);
			if (hero) {
				text(hero, "title", p, true);
				text(hero, "description", p);
				oneOf(hero, "decoration", ["none", "streaks"], p);
			}
		}
		list(obj, "sections", path)?.forEach((sectionValue, i) => {
			const p = at(at(path, "sections"), i);
			const section = record(sectionValue, p, [
				"type",
				"title",
				"all",
				"items",
			]);
			if (!section) return;
			oneOf(section, "type", ["cards", "links", "list", "support"], p, true);
			text(section, "title", p);
			if (section.all !== undefined) link(section.all, at(p, "all"));
			list(section, "items", p, true)?.forEach((itemValue, j) => {
				const ip = at(at(p, "items"), j);
				const item = record(itemValue, ip, [
					"title",
					"description",
					"href",
					"icon",
					"label",
				]);
				if (!item) return;
				text(item, "title", ip, true);
				text(item, "description", ip);
				href(item, "href", ip, true);
				icon(item, "icon", ip);
				text(item, "label", ip, section.type === "support");
			});
		});
	}

	// --- root ---

	plain(input, "site");
	const site = record(input, "site", [
		"name",
		"description",
		"logo",
		"favicon",
		"template",
		"theme",
		"navbar",
		"navigation",
		"sidebar",
		"toc",
		"contextual",
		"footer",
		"home",
		"banner",
		"api",
		"redirects",
		"seo",
	]);
	if (!site) return issues;
	const p = (key: string) => at("site", key);

	text(site, "name", "site", true);
	text(site, "description", "site");
	text(site, "template", "site", true);
	text(site, "favicon", "site");
	if (site.logo !== undefined) {
		const logo = record(site.logo, p("logo"), ["light", "dark", "href"]);
		if (logo) {
			text(logo, "light", p("logo"), true);
			text(logo, "dark", p("logo"));
			href(logo, "href", p("logo"));
		}
	}
	if (site.theme !== undefined) theme(site.theme, p("theme"));
	if (site.navbar !== undefined) {
		const navbar = record(site.navbar, p("navbar"), [
			"label",
			"links",
			"primary",
			"github",
		]);
		if (navbar) {
			text(navbar, "label", p("navbar"));
			list(navbar, "links", p("navbar"))?.forEach((l, i) => {
				link(l, at(at(p("navbar"), "links"), i));
			});
			if (navbar.primary !== undefined)
				link(navbar.primary, at(p("navbar"), "primary"));
			href(navbar, "github", p("navbar"));
		}
	}
	if (site.navigation !== undefined)
		navigation(site.navigation, p("navigation"));
	if (site.sidebar !== undefined) {
		const sidebar = record(site.sidebar, p("sidebar"), [
			"collapsible",
			"defaultOpenLevel",
		]);
		if (sidebar) {
			bool(sidebar, "collapsible", p("sidebar"));
			const level = sidebar.defaultOpenLevel;
			if (
				level !== undefined &&
				!(Number.isInteger(level) && (level as number) >= 0)
			) {
				error(
					at(p("sidebar"), "defaultOpenLevel"),
					"must be a whole number, 0 or more",
				);
			}
		}
	}
	if (site.toc !== undefined) {
		const toc = record(site.toc, p("toc"), ["enabled", "depth"]);
		if (toc) {
			bool(toc, "enabled", p("toc"));
			oneOf(toc, "depth", [2, 3, 4], p("toc"));
		}
	}
	if (site.contextual !== undefined) {
		const contextual = record(site.contextual, p("contextual"), ["options"]);
		const options =
			contextual && list(contextual, "options", p("contextual"), true);
		options?.forEach((o, i) => {
			if (!CONTEXTUAL.includes(o as string)) {
				error(
					at(at(p("contextual"), "options"), i),
					`must be one of ${CONTEXTUAL.map((c) => `"${c}"`).join(", ")}`,
				);
			}
		});
	}
	if (site.footer !== undefined) {
		const footer = record(site.footer, p("footer"), ["socials", "columns"]);
		if (footer) {
			if (footer.socials !== undefined) {
				const socials = record(
					footer.socials,
					at(p("footer"), "socials"),
					SOCIALS,
				);
				if (socials)
					for (const key of Object.keys(socials))
						href(socials, key, at(p("footer"), "socials"));
			}
			list(footer, "columns", p("footer"))?.forEach((c, i) => {
				const cp = at(at(p("footer"), "columns"), i);
				const column = record(c, cp, ["title", "links"]);
				if (!column) return;
				text(column, "title", cp, true);
				list(column, "links", cp, true)?.forEach((l, j) => {
					link(l, at(at(cp, "links"), j));
				});
			});
		}
	}
	if (site.home !== undefined) home(site.home, p("home"));
	if (site.banner !== undefined) {
		const banner = record(site.banner, p("banner"), ["content", "dismissible"]);
		if (banner) {
			text(banner, "content", p("banner"), true);
			bool(banner, "dismissible", p("banner"));
		}
	}
	if (site.api !== undefined) {
		const api = record(site.api, p("api"), ["openapi", "playground"]);
		if (api) {
			const specs = api.openapi;
			if (Array.isArray(specs)) {
				specs.forEach((spec, i) => {
					if (typeof spec !== "string" || spec.trim() === "") {
						error(at(at(p("api"), "openapi"), i), "must be a non-empty string");
					}
				});
			} else text(api, "openapi", p("api"), true);
			oneOf(api, "playground", ["interactive", "simple", "none"], p("api"));
		}
	}
	list(site, "redirects", "site")?.forEach((r, i) => {
		const rp = at(p("redirects"), i);
		const redirect = record(r, rp, ["from", "to", "permanent"]);
		if (!redirect) return;
		href(redirect, "from", rp, true);
		href(redirect, "to", rp, true);
		bool(redirect, "permanent", rp);
	});
	if (site.seo !== undefined) {
		const seo = record(site.seo, p("seo"), ["indexing", "metatags"]);
		if (seo) {
			oneOf(seo, "indexing", ["navigable", "all"], p("seo"));
			if (
				seo.metatags !== undefined &&
				record(
					seo.metatags,
					at(p("seo"), "metatags"),
					Object.keys(seo.metatags as Rec),
				)
			) {
				for (const key of Object.keys(seo.metatags as Rec))
					text(seo.metatags as Rec, key, at(p("seo"), "metatags"));
			}
		}
	}
	return issues;
}

/** True when the config has no errors; warnings are allowed. */
export function isValidSite(input: unknown): input is SiteConfig {
	return validateSite(input).every((i) => i.severity !== "error");
}

function isRecord(value: unknown): value is Rec {
	if (typeof value !== "object" || value === null || Array.isArray(value))
		return false;
	const proto = Object.getPrototypeOf(value);
	return proto === Object.prototype || proto === null;
}
