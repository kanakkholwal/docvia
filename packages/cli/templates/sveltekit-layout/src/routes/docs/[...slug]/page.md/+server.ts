import { error } from "@sveltejs/kit";
import { source } from "~lib/source";
import type { EntryGenerator, RequestHandler } from "./$types";

// The page's Markdown source, for "Copy page", "View as Markdown" and AI chats. Bundled by Vite
// (no filesystem at runtime, so it works on Workers); the glob must match `defineDocs({ dir })`.
const files = import.meta.glob<string>("/content/docs/**/*.md", {
	query: "?raw",
	import: "default",
});

export const prerender = true;

export const entries: EntryGenerator = () =>
	source.getPages().map((page) => ({ slug: page.slugs.join("/") }));

export const GET: RequestHandler = async ({ params }) => {
	const page = source.getPage(params.slug.split("/").filter(Boolean));
	const load = page && files[`/content/docs/${page.path}`];
	if (!load) error(404, "Page not found");
	return new Response(await load(), {
		headers: { "content-type": "text/markdown; charset=utf-8" },
	});
};
