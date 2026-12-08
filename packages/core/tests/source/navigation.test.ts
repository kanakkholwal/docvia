import { describe, expect, it } from "vitest";
import type { SiteNavigation } from "../../src/site";
import { buildNavigation, findTab, firstUrl, loader } from "../../src/source";

const page = (slug: string, title?: string) => ({
	slugs: slug ? slug.split("/") : [],
	url: slug ? `/docs/${slug}` : "/docs",
	path: `${slug || "index"}.md`,
	data: { title },
});
const pages = [
	page("", "What is Acme?"),
	page("quickstart", "Quickstart"),
	page("send/otel", "OpenTelemetry"),
	page("send/vector", "Vector"),
	page("query/apl", "APL"),
	page("hidden", "Hidden"),
];

const navigation: SiteNavigation = {
	tabs: [
		{
			tab: "Documentation",
			icon: "lucide:book",
			groups: [
				{
					group: "Platform overview",
					pages: [
						"index",
						{ page: "quickstart", icon: "lucide:rocket", title: "Get started" },
					],
				},
				{
					group: "Send data",
					pages: [
						{
							group: "Integrations",
							expanded: true,
							pages: ["send/otel", "send/vector", "send/missing"],
						},
					],
				},
			],
		},
		{ tab: "Query reference", pages: ["query/apl"] },
		{ tab: "API reference", href: "https://api.acme.dev" },
	],
};

describe("buildNavigation", () => {
	const result = buildNavigation(navigation, pages);

	it("turns tabs into root folders and link-only tabs into external items", () => {
		expect(
			result.tree.children.map((n) => [
				n.type,
				n.name,
				n.type === "folder"
					? n.root
					: n.type === "page"
						? n.external
						: undefined,
			]),
		).toEqual([
			["folder", "Documentation", true],
			["folder", "Query reference", true],
			["page", "API reference", true],
		]);
	});

	it("keeps group structure, titles, icons and open state", () => {
		const docs = result.tree.children[0] as Extract<
			(typeof result.tree.children)[number],
			{ type: "folder" }
		>;
		expect(docs.icon).toBe("lucide:book");
		const [overview, send] = docs.children as Array<
			Extract<(typeof docs.children)[number], { type: "folder" }>
		>;
		expect(overview?.defaultOpen).toBe(true);
		expect(overview?.children).toEqual([
			{ type: "page", name: "What is Acme?", url: "/docs", $id: "index.md" },
			{
				type: "page",
				name: "Get started",
				url: "/docs/quickstart",
				icon: "lucide:rocket",
				$id: "quickstart.md",
			},
		]);
		const integrations = send?.children[0] as typeof overview;
		expect(integrations?.defaultOpen).toBe(true);
		expect(integrations?.children.map((n) => n.name)).toEqual([
			"OpenTelemetry",
			"Vector",
		]);
	});

	it("reports listed pages that do not exist and pages left out", () => {
		expect(result.missing).toEqual([
			{
				slug: "send/missing",
				path: "navigation.tabs[0].groups[1].pages[0].pages[2]",
			},
		]);
		expect(result.unlisted).toEqual(["/docs/hidden"]);
	});

	it("finds the active tab and a tab's first page", () => {
		expect(findTab(result.tree, "/docs/send/vector")?.name).toBe(
			"Documentation",
		);
		expect(findTab(result.tree, "/docs/query/apl")?.name).toBe(
			"Query reference",
		);
		expect(findTab(result.tree, "/docs/hidden")).toBeUndefined();
		expect(firstUrl(result.tree.children[1] as never)).toBe("/docs/query/apl");
	});

	it("builds a single sidebar when there are no tabs", () => {
		const flat = buildNavigation(
			{
				groups: [{ group: "Start", pages: ["quickstart"] }],
				pages: ["hidden"],
			},
			pages,
		);
		expect(flat.tree.children.map((n) => n.name)).toEqual(["Start", "Hidden"]);
	});
});

describe("loader({ navigation })", () => {
	const source = {
		files: [
			{
				type: "page" as const,
				path: "quickstart.md",
				data: { title: "Quickstart" },
			},
			{
				type: "page" as const,
				path: "guide/install.md",
				data: { title: "Install" },
			},
			{
				type: "meta" as const,
				path: "meta.json",
				data: { pages: ["guide", "quickstart"] },
			},
		],
	};

	it("orders the sidebar by navigation and ignores meta.json", () => {
		const docs = loader({
			baseUrl: "/docs",
			source,
			navigation: { pages: ["quickstart", "guide/install"] },
		});
		expect(docs.pageTree.children.map((n) => n.name)).toEqual([
			"Quickstart",
			"Install",
		]);
		expect(docs.getNavigation()?.unlisted).toEqual([]);
	});

	it("falls back to meta.json without navigation", () => {
		const docs = loader({ baseUrl: "/docs", source });
		expect(docs.pageTree.children.map((n) => n.name)).toEqual([
			"Guide",
			"Quickstart",
		]);
		expect(docs.getNavigation()).toBeUndefined();
	});
});
