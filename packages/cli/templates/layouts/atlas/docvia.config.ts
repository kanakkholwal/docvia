import { defineConfig, defineSite } from "@docvia/build/vite";
import { shiki } from "@docvia/plugin-shiki";

// Everything the atlas layout shows comes from `site`. Icons: "lucide:<name>" (lucide.dev) or
// "si:<brand>" (simpleicons.org), resolved to SVG at build time.
export default defineConfig({
	// Both palettes as CSS variables; atlas.css picks one per theme, so switching needs no re-highlight.
	plugins: [
		shiki({
			themes: { light: "github-light", dark: "github-dark" },
			defaultColor: false,
		}),
	],
	site: defineSite({
		name: "My project",
		template: "atlas",
		theme: {
			colors: { primary: "#7c3aed", dark: "#a78bfa" },
			appearance: { default: "system" },
		},
		navbar: {
			label: "Docs",
			primary: { label: "Get started", href: "/docs/guides/writing" },
		},
		navigation: {
			tabs: [
				{
					tab: "Documentation",
					groups: [
						{
							group: "Overview",
							pages: [{ page: "index", icon: "lucide:book-open" }],
						},
						{
							group: "Guides",
							pages: [{ page: "guides/writing", icon: "lucide:pen-line" }],
						},
					],
				},
			],
		},
		contextual: { options: ["copy", "view", "chatgpt", "claude"] },
		home: {
			hero: {
				title: "Everything you need to get going.",
				description:
					"Guides and reference for My project, compiled into the app you already ship.",
				decoration: "streaks",
			},
			sections: [
				{
					type: "cards",
					items: [
						{
							title: "Write a page",
							description: "Markdown features available out of the box.",
							href: "/docs/guides/writing",
							icon: "lucide:pen-line",
						},
						{
							title: "Configure",
							description:
								"Navigation, theme and this home page live in docvia.config.ts.",
							href: "/docs/guides/writing",
							icon: "lucide:settings",
						},
						{
							title: "Search",
							description: "Press Ctrl K anywhere to search every page.",
							href: "/docs/guides/writing",
							icon: "lucide:search",
						},
					],
				},
			],
		},
	}),
});
