import type { NavEntry, NavGroup, SiteNavigation } from "../site/types";
import type { PageTree } from "./runtime";

/** What `buildNavigation` needs from a page: loader pages and collection pages both fit. */
export interface NavigablePage {
	slugs: string[];
	url: string;
	/** Source path; becomes the tree node's `$id`. */
	path?: string;
	data: { title?: string };
}

export interface NavigationResult {
	tree: PageTree.Root;
	/** Slugs the navigation lists that no page has, with where they are listed. */
	missing: Array<{ slug: string; path: string }>;
	/** URLs of pages the navigation leaves out: they build and route, but have no sidebar entry. */
	unlisted: string[];
}

/**
 * Builds the page tree from `site.navigation`. Tabs become root folders, so a sidebar that already
 * follows `root` folders shows one tab at a time; a tab with only `href` becomes an external link.
 * Top-level groups start open; nested groups follow `expanded` (closed by default).
 */
export function buildNavigation(
	navigation: SiteNavigation,
	pages: readonly NavigablePage[],
	name = "Docs",
): NavigationResult {
	const bySlug = new Map(pages.map((p) => [p.slugs.join("/"), p]));
	const listed = new Set<string>();
	const missing: NavigationResult["missing"] = [];

	function entry(value: NavEntry, path: string): PageTree.Node | undefined {
		if (typeof value !== "string" && "group" in value)
			return group(value, path, false);
		const ref = typeof value === "string" ? { page: value } : value;
		// `index` is the collection root, as in Mintlify and file-based routing.
		const key = ref.page === "index" ? "" : ref.page.replace(/\/index$/, "");
		const page = bySlug.get(key);
		if (!page) {
			missing.push({ slug: ref.page, path });
			return undefined;
		}
		listed.add(page.url);
		return {
			type: "page",
			name: ref.title ?? page.data.title ?? ref.page,
			url: page.url,
			...(ref.icon ? { icon: ref.icon } : {}),
			...(page.path ? { $id: page.path } : {}),
		};
	}

	function entries(values: readonly NavEntry[], path: string): PageTree.Node[] {
		return values.flatMap((v, i) => entry(v, `${path}[${i}]`) ?? []);
	}

	function group(
		value: NavGroup,
		path: string,
		topLevel: boolean,
	): PageTree.Folder {
		return {
			type: "folder",
			name: value.group,
			children: entries(value.pages, `${path}.pages`),
			defaultOpen: topLevel || value.expanded === true,
			...(value.icon ? { icon: value.icon } : {}),
			$id: path,
		};
	}

	const groups = (values: readonly NavGroup[] | undefined, path: string) =>
		(values ?? []).map((g, i) => group(g, `${path}[${i}]`, true));

	let children: PageTree.Node[];
	if (navigation.tabs?.length) {
		children = navigation.tabs.map((tab, i): PageTree.Node => {
			const path = `navigation.tabs[${i}]`;
			const inner = [
				...groups(tab.groups, `${path}.groups`),
				...entries(tab.pages ?? [], `${path}.pages`),
			];
			if (tab.href && inner.length === 0) {
				return {
					type: "page",
					name: tab.tab,
					url: tab.href,
					external: /^https?:\/\//.test(tab.href),
					...(tab.icon ? { icon: tab.icon } : {}),
				};
			}
			return {
				type: "folder",
				name: tab.tab,
				children: inner,
				root: true,
				defaultOpen: true,
				...(tab.icon ? { icon: tab.icon } : {}),
				$id: path,
			};
		});
	} else {
		children = [
			...groups(navigation.groups, "navigation.groups"),
			...entries(navigation.pages ?? [], "navigation.pages"),
		];
	}

	return {
		tree: { name, children },
		missing,
		unlisted: pages.map((p) => p.url).filter((url) => !listed.has(url)),
	};
}

/** The tab (root folder or tab link) whose subtree holds `url`, for highlighting the active tab. */
export function findTab(
	tree: PageTree.Root,
	url: string,
): PageTree.Node | undefined {
	const holds = (node: PageTree.Node): boolean =>
		node.type === "page"
			? node.url === url
			: node.type === "folder"
				? node.index?.url === url || node.children.some(holds)
				: false;
	return tree.children.find((n) =>
		n.type === "folder" && n.root
			? holds(n)
			: n.type === "page" && n.url === url,
	);
}

/** The first page URL inside a node, depth first: where a tab or group links to. */
export function firstUrl(
	node: PageTree.Node | PageTree.Root,
): string | undefined {
	if ("type" in node && node.type === "page") return node.url;
	if ("type" in node && node.type === "separator") return undefined;
	const folder = node as PageTree.Folder | PageTree.Root;
	if ("index" in folder && folder.index) return folder.index.url;
	for (const child of folder.children) {
		const url = firstUrl(child);
		if (url) return url;
	}
	return undefined;
}
