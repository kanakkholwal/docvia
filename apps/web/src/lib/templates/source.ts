import { type LoaderOutput, loader } from "@docvia/core/source";
import { defineDocs } from "@docvia/core/source/macro";
import { previewSite } from "./preview-site.ts";

// One Markdown folder for every template preview; only the layout around it changes.
const docs = defineDocs({ dir: "src/templates/sample" });
const files = docs.toDocviaSource();

type SamplePage = Extract<
	(typeof files.files)[number],
	{ type: "page" }
>["data"];
const sources = new Map<string, LoaderOutput<SamplePage>>();

/** The sample docs with URLs under `/templates/<id>`, ordered by the preview site's navigation. */
export function sampleSource(id: string): LoaderOutput<SamplePage> {
	let source = sources.get(id);
	if (!source) {
		source = loader({
			baseUrl: `/templates/${id}`,
			source: files,
			navigation: previewSite.navigation,
		});
		sources.set(id, source);
	}
	return source;
}
