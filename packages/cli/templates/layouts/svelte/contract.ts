import type { RenderOutput } from "@docvia/core/render";
import type { SiteConfig, SiteHome } from "@docvia/core/site";
import type { PageTree } from "@docvia/core/source";
import type { Snippet } from "svelte";

// Decision (architecture): every Svelte template ships the same slots with these props, so a
// template is a folder you swap. Data comes in as props; templates never import app modules.

/** Navbar, sidebar and the area the page or home renders into. */
export interface LayoutProps {
	site: SiteConfig | undefined;
	/** SVG markup per `lucide:`/`si:` icon, resolved at build time. */
	icons: Record<string, string>;
	tree: PageTree.Root;
	/** Current pathname, without a trailing slash. */
	current: string;
	/** Search endpoint taking `?query=`; omit to hide search. */
	searchUrl?: string;
	/** localStorage key for the light/dark choice, shared with the host app's own toggle. */
	themeStorageKey?: string;
	children: Snippet;
}

export interface TocItem {
	title: string;
	url: string;
	depth: number;
}

export interface PageData {
	title: string;
	description?: string;
	url: string;
	content: RenderOutput;
	toc: TocItem[];
	/** The page's raw Markdown, for "Copy page"; omit to hide the menu. */
	markdownUrl?: string;
}

/** One docs page: header, body and table of contents. */
export interface PageProps {
	site: SiteConfig | undefined;
	page: PageData;
}

/** The docs index when `site.home` is set. */
export interface HomeProps {
	site: SiteConfig | undefined;
	home: SiteHome;
}
