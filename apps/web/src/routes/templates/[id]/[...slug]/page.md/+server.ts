import { error } from "@sveltejs/kit";
import { catalog } from "#lib/templates/catalog.ts";
import { sampleSource } from "#lib/templates/source.ts";
import type { EntryGenerator, RequestHandler } from "./$types";

// Raw Markdown for the preview's "Copy page"; bundled by Vite, so no filesystem on the Worker.
const files = import.meta.glob<string>("/src/templates/sample/**/*.md", {
	query: "?raw",
	import: "default",
});

export const prerender = true;

export const entries: EntryGenerator = () =>
	catalog.flatMap((t) =>
		sampleSource(t.id)
			.getPages()
			.map((p) => ({ id: t.id, slug: p.slugs.join("/") })),
	);

export const GET: RequestHandler = async ({ params }) => {
	const page = sampleSource(params.id).getPage(
		params.slug.split("/").filter(Boolean),
	);
	const load = page && files[`/src/templates/sample/${page.path}`];
	if (!load) error(404, "Page not found");
	return new Response(await load(), {
		headers: { "content-type": "text/markdown; charset=utf-8" },
	});
};
