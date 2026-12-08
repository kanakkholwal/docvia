import AtlasHome from "@docvia/cli/templates/layouts/atlas/svelte/Home.svelte";
import AtlasLayout from "@docvia/cli/templates/layouts/atlas/svelte/Layout.svelte";
import AtlasPage from "@docvia/cli/templates/layouts/atlas/svelte/Page.svelte";

/** Each template's slots: the same files `docvia init --template <id>` copies into an app. */
const slots = {
	atlas: { Layout: AtlasLayout, Page: AtlasPage, Home: AtlasHome },
};

type Slots = (typeof slots)[keyof typeof slots];

/** Slots for a catalog id; the routes 404 on unknown ids before they get here. */
export function slotsFor(id: string): Slots {
	const found = (slots as Record<string, Slots>)[id];
	if (!found) throw new Error(`No slots for template "${id}"`);
	return found;
}
