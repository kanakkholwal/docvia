import { error } from "@sveltejs/kit";
import { catalog } from "#lib/templates/catalog.ts";
import { sampleSource } from "#lib/templates/source.ts";
import type { EntryGenerator, PageServerLoad } from "./$types";

// Every template x every sample page, so the prerenderer writes them all.
export const entries: EntryGenerator = () =>
	catalog.flatMap((t) =>
		sampleSource(t.id)
			.getPages()
			.map((p) => ({ id: t.id, slug: p.slugs.join("/") })),
	);

export const load: PageServerLoad = async ({ params }) => {
	const slugs = params.slug.split("/").filter(Boolean);
	const page = sampleSource(params.id).getPage(slugs);
	if (!page) error(404, "Page not found");
	const { content, toc } = await page.data.load();
	return {
		title: page.data.title,
		description: page.data.description,
		url: page.url,
		isIndex: slugs.length === 0,
		content,
		toc,
	};
};
