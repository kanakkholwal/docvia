import { site } from "virtual:docvia/site";
import { loader } from "@docvia/core/source";
import { defineDocs } from "@docvia/core/source/macro";

const docs = defineDocs({ dir: "content/docs" });

// `site.navigation` in docvia.config orders the sidebar; without it, folders and meta.json do.
export const source = loader({
	baseUrl: "/docs",
	source: docs.toDocviaSource(),
	navigation: site?.navigation,
});

// A slug in `site.navigation` that matches no page would silently vanish from the sidebar.
for (const { slug, path } of source.getNavigation()?.missing ?? []) {
	console.warn(`[docvia] site.${path}: no page "${slug}" in content/docs`);
}
