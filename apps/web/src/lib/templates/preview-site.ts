import { defineSite, type SiteConfig } from "@docvia/core/site";

/**
 * The one site every template preview renders. Hrefs are written against `/docs`; `siteFor`
 * rebases them onto `/templates/<id>`, so the same config serves every template. After changing
 * an icon, run `pnpm templates:icons` to regenerate icons.json.
 */
export const previewSite = defineSite({
	name: "Atlas",
	description: "An open-source event store.",
	template: "preview",
	theme: {
		colors: { primary: "#7c3aed", dark: "#a78bfa" },
		appearance: { default: "system" },
	},
	navbar: {
		label: "Docs",
		primary: { label: "Get started", href: "/docs/quickstart" },
		github: "https://github.com/kanakkholwal/docvia",
	},
	navigation: {
		tabs: [
			{
				tab: "Documentation",
				groups: [
					{
						group: "Getting started",
						pages: [
							{ page: "index", icon: "lucide:book-open" },
							{ page: "quickstart", icon: "lucide:rocket" },
						],
					},
					{
						group: "Concepts",
						pages: [
							{ page: "concepts/architecture", icon: "lucide:layers" },
							{ page: "concepts/events", icon: "lucide:activity" },
						],
					},
					{
						group: "Guides",
						pages: [
							{ page: "guides/install", icon: "lucide:download" },
							{ page: "guides/configuration", icon: "lucide:settings" },
							{
								group: "Deploy",
								icon: "lucide:cloud-upload",
								pages: [
									{ page: "guides/deploy/cloudflare", icon: "si:cloudflare" },
									{ page: "guides/deploy/docker", icon: "si:docker" },
								],
							},
						],
					},
				],
			},
			{
				tab: "Reference",
				groups: [
					{
						group: "Reference",
						pages: [
							{ page: "reference/cli", icon: "lucide:square-terminal" },
							{ page: "reference/api", icon: "lucide:webhook" },
							{ page: "reference/errors", icon: "lucide:circle-alert" },
						],
					},
				],
			},
			{
				tab: "Changelog",
				href: "https://github.com/kanakkholwal/docvia/releases",
			},
		],
	},
	toc: { depth: 3 },
	contextual: { options: ["copy", "view", "chatgpt", "claude"] },
	footer: { socials: { github: "https://github.com/kanakkholwal/docvia" } },
	home: {
		hero: {
			title: "From first event to a fast answer.",
			description:
				"Send JSON events, keep them in your own bucket and query them with SQL in milliseconds.",
			decoration: "streaks",
		},
		sections: [
			{
				type: "cards",
				items: [
					{
						title: "Quickstart",
						description: "Send your first event in five minutes.",
						href: "/docs/quickstart",
						icon: "lucide:rocket",
					},
					{
						title: "Architecture",
						description: "How ingest, storage and queries fit together.",
						href: "/docs/concepts/architecture",
						icon: "lucide:layers",
					},
					{
						title: "HTTP API",
						description: "Send and query events over HTTP.",
						href: "/docs/reference/api",
						icon: "lucide:webhook",
					},
				],
			},
			{
				type: "links",
				title: "Deploy",
				all: { label: "All guides", href: "/docs/guides/install" },
				items: [
					{
						title: "Cloudflare",
						description: "Queries on Workers, storage on R2.",
						href: "/docs/guides/deploy/cloudflare",
						icon: "si:cloudflare",
					},
					{
						title: "Docker",
						description: "One container for everything.",
						href: "/docs/guides/deploy/docker",
						icon: "si:docker",
					},
					{
						title: "Node.js",
						description: "Install the CLI from npm.",
						href: "/docs/guides/install",
						icon: "si:nodedotjs",
					},
				],
			},
			{
				type: "list",
				title: "Explore",
				items: [
					{
						title: "Events",
						description: "The shape of an event and the fields Atlas adds.",
						href: "/docs/concepts/events",
					},
					{
						title: "Configuration",
						description: "Every option in atlas.config.ts, with defaults.",
						href: "/docs/guides/configuration",
					},
					{
						title: "CLI",
						description: "Every atlas command and flag.",
						href: "/docs/reference/cli",
					},
					{
						title: "Errors",
						description: "Error codes the API returns and how to fix them.",
						href: "/docs/reference/errors",
					},
				],
			},
			{
				type: "support",
				items: [
					{
						title: "Build with the community",
						description: "Ask questions and share what you build.",
						href: "https://github.com/kanakkholwal/docvia/discussions",
						label: "Open discussions",
						icon: "si:github",
					},
					{
						title: "Report a problem",
						description: "Found a bug? Tell us what happened.",
						href: "https://github.com/kanakkholwal/docvia/issues",
						label: "Open an issue",
						icon: "lucide:life-buoy",
					},
				],
			},
		],
	},
});

/** The preview site with every `/docs` link pointing at `/templates/<id>`. */
export function siteFor(id: string): SiteConfig {
	return JSON.parse(
		JSON.stringify(previewSite).replace(
			/"\/docs(?=[/"#])/g,
			`"/templates/${id}`,
		),
	);
}
