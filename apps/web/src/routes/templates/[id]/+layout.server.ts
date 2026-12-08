import { error } from "@sveltejs/kit";
import { findTemplate } from "#lib/templates/catalog.ts";
import { sampleSource } from "#lib/templates/source.ts";
import type { LayoutServerLoad } from "./$types";

// Previews are static, like the docs: the Worker never renders them. The page's `entries`
// list every template id, so the layout needs none.
export const prerender = true;

export const load: LayoutServerLoad = ({ params }) => {
	const template = findTemplate(params.id);
	if (!template) error(404, "Template not found");
	return { template, tree: sampleSource(template.id).pageTree };
};
