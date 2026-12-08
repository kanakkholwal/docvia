import { describe, expect, it } from "vitest";
import {
	defineSite,
	formatSiteIssues,
	isValidSite,
	validateSite,
} from "../../src/site";

const site = defineSite({
	name: "Acme",
	template: "atlas",
	logo: { light: "/logo.svg", dark: "/logo-dark.svg" },
	theme: {
		colors: { primary: "#7c3aed", dark: "oklch(72% 0.17 295)" },
		radius: "md",
		appearance: { default: "system" },
	},
	navbar: {
		label: "Docs",
		primary: { label: "Open console", href: "https://console.acme.dev" },
		github: "https://github.com/acme/acme",
	},
	navigation: {
		tabs: [
			{
				tab: "Documentation",
				groups: [
					{
						group: "Platform overview",
						pages: ["index", { page: "quickstart", icon: "lucide:rocket" }],
					},
					{
						group: "Send data",
						pages: [
							"send/methods",
							{ group: "Integrations", expanded: false, pages: ["send/otel"] },
						],
					},
				],
			},
			{ tab: "API reference", href: "/api-reference" },
		],
	},
	toc: { depth: 3 },
	contextual: { options: ["copy", "view", "claude"] },
	footer: {
		socials: { github: "https://github.com/acme", x: "https://x.com/acme" },
	},
	home: {
		hero: { title: "From first event to scale.", decoration: "streaks" },
		sections: [
			{
				type: "cards",
				items: [
					{
						title: "Quickstart",
						href: "/docs/quickstart",
						icon: "lucide:rocket",
					},
				],
			},
			{
				type: "links",
				title: "Send data",
				all: { label: "All integrations", href: "/docs/send" },
				items: [
					{ title: "Python", href: "/docs/send/python", icon: "si:python" },
				],
			},
			{
				type: "support",
				items: [
					{
						title: "Community",
						href: "https://discord.gg/acme",
						label: "Visit Discord",
					},
				],
			},
		],
	},
	redirects: [{ from: "/old", to: "/docs/quickstart", permanent: true }],
});

const messages = (input: unknown) =>
	validateSite(input).map((i) => `${i.severity} ${i.path}: ${i.message}`);

describe("validateSite", () => {
	it("accepts a realistic site config", () => {
		expect(validateSite(site)).toEqual([]);
		expect(isValidSite(site)).toBe(true);
	});

	it("requires name and template", () => {
		expect(messages({})).toEqual([
			"error site.name: is required",
			"error site.template: is required",
		]);
	});

	it("rejects non-CSS colours and unknown enum values", () => {
		const issues = messages({
			...site,
			theme: { colors: { primary: "purple" }, radius: "xl" },
		});
		expect(issues).toContain(
			'error site.theme.colors.primary: "purple" is not a CSS colour (hex, oklch(), rgb(), hsl())',
		);
		expect(issues).toContain(
			'error site.theme.radius: must be one of "none", "sm", "md", "lg"',
		);
	});

	it("points at the exact navigation entry and explains slug mistakes", () => {
		const issues = messages({
			...site,
			navigation: {
				tabs: [
					{
						tab: "Docs",
						groups: [
							{ group: "Start", pages: ["/intro.md", "intro", "intro"] },
						],
					},
				],
			},
		});
		expect(issues).toContain(
			'error site.navigation.tabs[0].groups[0].pages[0]: "/intro.md" must be a page slug like "guide/install", without a leading "/" or extension',
		);
		expect(issues).toContain(
			'warning site.navigation.tabs[0].groups[0].pages[2]: "intro" is already listed at site.navigation.tabs[0].groups[0].pages[1]',
		);
	});

	it("needs a tab to hold pages or link out", () => {
		expect(
			messages({ ...site, navigation: { tabs: [{ tab: "Empty" }] } }),
		).toContain(
			'error site.navigation.tabs[0]: needs "groups", "pages" or "href"',
		);
	});

	it("rejects values that cannot reach the browser as JSON", () => {
		const issues = messages({
			...site,
			banner: { content: "Hi", render: () => "x" },
			extra: new Date(),
		});
		expect(issues).toContain(
			"error site.banner.render: must be plain data, got function",
		);
		expect(issues).toContain("error site.extra: must be plain data, got Date");
	});

	it("warns on unknown fields without failing", () => {
		const issues = validateSite({ ...site, navbr: {} });
		expect(issues).toEqual([
			{
				path: "site.navbr",
				message: 'unknown field "navbr"',
				severity: "warning",
			},
		]);
		expect(isValidSite({ ...site, navbr: {} })).toBe(true);
	});

	it("checks icons, links and home section rules", () => {
		const issues = messages({
			...site,
			navbar: {
				primary: { label: "Go", href: "console.acme.dev", icon: "rocket" },
			},
			home: {
				sections: [
					{ type: "support", items: [{ title: "Help", href: "/help" }] },
				],
			},
		});
		expect(issues).toContain(
			'error site.navbar.primary.href: "console.acme.dev" must start with "/", "#", "https://" or "mailto:"',
		);
		expect(issues).toContain(
			'error site.navbar.primary.icon: "rocket" must be "lucide:<name>", "si:<brand>", a path or a URL',
		);
		expect(issues).toContain(
			"error site.home.sections[0].items[0].label: is required",
		);
	});

	it("formats errors before warnings", () => {
		const text = formatSiteIssues(
			validateSite({
				name: "Acme",
				template: "atlas",
				typo: 1,
				theme: { colors: {} },
			}),
		);
		expect(text.split("\n")).toEqual([
			"  x site.theme.colors.primary: is required",
			'  ! site.typo: unknown field "typo"',
		]);
	});
});
