import { createFromSource, createSearchHandler } from "@docvia/search";
import { error } from "@sveltejs/kit";
import { findTemplate } from "#lib/templates/catalog.ts";
import { sampleSource } from "#lib/templates/source.ts";
import type { RequestHandler } from "./$types";

// Search over the sample docs, with result URLs under the previewed template.
export const prerender = false;

const handlers = new Map<
	string,
	Promise<(request: Request) => Promise<Response>>
>();

export const GET: RequestHandler = async ({ params, request }) => {
	if (!findTemplate(params.id)) error(404, "Template not found");
	let handler = handlers.get(params.id);
	if (!handler) {
		handler = createFromSource(sampleSource(params.id)).then(
			createSearchHandler,
		);
		handler.catch(() => handlers.delete(params.id));
		handlers.set(params.id, handler);
	}
	return (await handler)(request);
};
