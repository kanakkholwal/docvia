// Field names follow Mintlify's docs.json where the meaning matches, so importing is mostly a copy.

/** A Lucide icon (`lucide:rocket`), a Simple Icons brand (`si:python`), or an image path or URL. */
export type IconRef = string;

export interface SiteLink {
	readonly label: string;
	readonly href: string;
	readonly icon?: IconRef;
}

export interface SiteLogo {
	readonly light: string;
	readonly dark?: string;
	/** Where the logo links; default `/`. */
	readonly href?: string;
}

export interface SiteTheme {
	/** CSS colours: hex, or `oklch()`, `rgb()`, `hsl()`. `light`/`dark` override `primary` per mode. */
	readonly colors: {
		readonly primary: string;
		readonly light?: string;
		readonly dark?: string;
	};
	readonly radius?: "none" | "sm" | "md" | "lg";
	readonly fonts?: {
		readonly heading?: string;
		readonly body?: string;
		readonly mono?: string;
	};
	readonly appearance?: {
		readonly default: "system" | "light" | "dark";
		/** Hide the theme toggle and keep `default`. */
		readonly strict?: boolean;
	};
}

export interface SiteNavbar {
	/** Text beside the logo, e.g. "Docs". */
	readonly label?: string;
	readonly links?: readonly SiteLink[];
	/** The one call to action, drawn in the accent colour. */
	readonly primary?: SiteLink;
	readonly github?: string;
}

/** A page by slug, with an optional sidebar title and icon. */
export interface NavPage {
	readonly page: string;
	readonly title?: string;
	readonly icon?: IconRef;
}

export interface NavGroup {
	readonly group: string;
	readonly icon?: IconRef;
	/** Nested groups start open when true; top-level groups are always open. */
	readonly expanded?: boolean;
	readonly pages: readonly NavEntry[];
}

/** A page slug (`guide/install`), a page with options, or a nested group. */
export type NavEntry = string | NavPage | NavGroup;

export interface NavTab {
	readonly tab: string;
	readonly icon?: IconRef;
	/** A tab that only links out, e.g. to an API reference site. */
	readonly href?: string;
	readonly groups?: readonly NavGroup[];
	readonly pages?: readonly NavEntry[];
}

/**
 * The sidebar and top tabs. Decision (product): this is the main way to order docs; folders and
 * `meta.json` only apply when it is absent. Pages left out still build but stay off the sidebar.
 */
export interface SiteNavigation {
	readonly tabs?: readonly NavTab[];
	readonly groups?: readonly NavGroup[];
	readonly pages?: readonly NavEntry[];
}

export type SocialKind =
	| "github"
	| "x"
	| "discord"
	| "linkedin"
	| "youtube"
	| "slack"
	| "bluesky"
	| "mastodon"
	| "website";

export interface SiteFooter {
	readonly socials?: Partial<Record<SocialKind, string>>;
	readonly columns?: readonly {
		readonly title: string;
		readonly links: readonly SiteLink[];
	}[];
}

/** Actions in a page's "Copy page" menu. */
export type ContextualOption =
	| "copy"
	| "view"
	| "chatgpt"
	| "claude"
	| "perplexity";

export interface HomeItem {
	readonly title: string;
	readonly description?: string;
	readonly href: string;
	readonly icon?: IconRef;
}

export type HomeSection =
	| {
			readonly type: "cards";
			readonly title?: string;
			readonly items: readonly HomeItem[];
	  }
	| {
			readonly type: "links";
			readonly title?: string;
			/** The "see all" link beside the title. */
			readonly all?: SiteLink;
			readonly items: readonly HomeItem[];
	  }
	| {
			readonly type: "list";
			readonly title?: string;
			readonly items: readonly HomeItem[];
	  }
	| {
			readonly type: "support";
			readonly title?: string;
			readonly items: readonly (HomeItem & { readonly label: string })[];
	  };

export interface SiteHome {
	readonly hero?: {
		readonly title: string;
		readonly description?: string;
		readonly decoration?: "none" | "streaks";
	};
	readonly sections?: readonly HomeSection[];
}

/** Everything a template reads. Plain data only, so it reaches Workers and the browser as JSON. */
export interface SiteConfig {
	readonly name: string;
	readonly description?: string;
	readonly logo?: SiteLogo;
	readonly favicon?: string;
	/** The scaffolded layout this site was built from. */
	readonly template: string;
	readonly theme?: SiteTheme;
	readonly navbar?: SiteNavbar;
	readonly navigation?: SiteNavigation;
	readonly sidebar?: {
		readonly collapsible?: boolean;
		readonly defaultOpenLevel?: number;
	};
	readonly toc?: { readonly enabled?: boolean; readonly depth?: 2 | 3 | 4 };
	readonly contextual?: { readonly options: readonly ContextualOption[] };
	readonly footer?: SiteFooter;
	readonly home?: SiteHome;
	readonly banner?: {
		readonly content: string;
		readonly dismissible?: boolean;
	};
	readonly api?: {
		readonly openapi: string | readonly string[];
		readonly playground?: "interactive" | "simple" | "none";
	};
	readonly redirects?: readonly {
		readonly from: string;
		readonly to: string;
		readonly permanent?: boolean;
	}[];
	readonly seo?: {
		readonly indexing?: "navigable" | "all";
		readonly metatags?: Readonly<Record<string, string>>;
	};
}
