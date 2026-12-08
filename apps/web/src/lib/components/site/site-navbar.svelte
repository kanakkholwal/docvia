<script lang="ts">
import { page } from "$app/state";
import { external } from "#lib/links.ts";
import Brand from "#lib/components/brand.svelte";
import { type MegaMenuGroup, MegaNavbar } from "#lib/components/blocks/mega-navbar/index.ts";
import SearchDialog from "#lib/components/docs/search-dialog.svelte";
import Github from "#lib/components/icons/github.svelte";
import IconRoll from "#lib/components/site/icon-roll.svelte";
import { RollText } from "#lib/components/text/roll-text/index.ts";
import ThemeToggle from "#lib/components/theme-toggle.svelte";
import { Button } from "#lib/components/ui/button/index.ts";

const REPO = "https://github.com/kanakkholwal/docvia";

// Decision (product): one navbar on every public page (marketing, docs, API reference, errors).
let { sticky = true }: { sticky?: boolean } = $props();
const groups: MegaMenuGroup[] = [
	{
		label: "Product",
		href: "/docs/packages",
		eyebrow: "Product",
		description: "Collections, a page tree, typed frontmatter and search, compiled at build time.",
		items: [
			{ label: "Core", href: "/docs/packages/core", description: "Source API, schema and renderers" },
			{ label: "Build", href: "/docs/packages/build", description: "Compiler, Vite and Next.js plugins" },
			{ label: "Search", href: "/docs/packages/search", description: "Index built with the docs" },
			{ label: "CLI", href: "/docs/packages/cli", description: "init, dev, build and sync" },
		],
		more: {
			heading: "Plugins",
			links: [
				{ label: "Shiki", href: "/docs/packages/plugin-shiki" },
				{ label: "Mermaid", href: "/docs/packages/plugin-mermaid" },
				{ label: "OpenAPI", href: "/docs/packages/plugin-openapi" },
			],
		},
		footer: { label: "All packages", href: "/docs/packages", hint: "Every package docvia ships" },
	},
	{
		label: "Frameworks",
		href: "/docs/guide/frameworks",
		eyebrow: "Frameworks",
		description: "One content pipeline, rendered by the framework your app already uses.",
		items: [
			{ label: "Next.js", href: "/docs/packages/build/next", description: "App Router and server components" },
			{ label: "SvelteKit", href: "/docs/packages/core/svelte", description: "Svelte 5 renderer" },
			{ label: "TanStack Start", href: "/docs/packages/core/react", description: "React renderer on Vite" },
			{ label: "Cloudflare Workers", href: "/#workers", description: "Measured on the edge" },
		],
		footer: { label: "Framework guide", href: "/docs/guide/frameworks" },
	},
	{
		label: "Resources",
		href: "/docs/guide",
		eyebrow: "Resources",
		description: "Guides for setting up, configuring and extending docvia.",
		items: [
			{ label: "Getting started", href: "/docs/getting-started", description: "Docs in an existing app" },
			{ label: "Architecture", href: "/docs/guide/architecture", description: "How the pipeline fits together" },
			{ label: "Configuration", href: "/docs/guide/configuration", description: "docvia.config.ts, field by field" },
			{ label: "Plugins", href: "/docs/guide/plugins", description: "Extend parsing and rendering" },
		],
		more: {
			links: [
				{ label: "Incremental builds", href: "/docs/guide/incremental-builds" },
				{ label: "API reference", href: "/api-reference" },
				{ label: "Changelog", href: `${REPO}/releases`, external: true },
			],
		},
	},
];

const links = [
	{ label: "Docs", href: "/docs/getting-started" },
	{ label: "Benchmarks", href: "/#numbers" },
	{ label: "API reference", href: "/api-reference" },
];

const ICON_BUTTON =
	"group/roll inline-flex size-9 items-center justify-center rounded-lg text-muted transition-[color,background-color,scale] duration-(--duration-fast) hover:bg-ink/[0.06] hover:text-ink active:scale-(--press-scale-icon)";
</script>

<!-- Page width, with gutters 12px short of the page's so the logo, past the bar's own inset,
     lines up with the hero. -->
<MegaNavbar
	variant="expand"
	{groups}
	{links}
	active={page.url.pathname}
	{sticky}
	class="site-header z-40 mx-auto max-w-page px-2 sm:px-7 lg:px-13 [&_nav[aria-label=Primary]]:max-w-none"
>
	{#snippet brand()}
		<Brand size="sm" />
	{/snippet}
	{#snippet actions()}
		<SearchDialog />
		<a href={REPO} {...external(REPO)} aria-label="docvia on GitHub" class="{ICON_BUTTON} max-sm:hidden">
			<IconRoll icon={Github} class="size-4" />
		</a>
		<ThemeToggle />
		<Button href="/docs/getting-started" class="group/roll mr-1 max-sm:hidden" data-track="cta_click" data-track-location="nav">
			<RollText text="Get started" groupHover size="sm" />
		</Button>
	{/snippet}
	{#snippet mobileActions()}
		<Button href="/docs/getting-started" class="w-full">Get started</Button>
		<Button href={REPO} {...external(REPO)} variant="secondary" class="w-full"><Github />GitHub</Button>
	{/snippet}
</MegaNavbar>
