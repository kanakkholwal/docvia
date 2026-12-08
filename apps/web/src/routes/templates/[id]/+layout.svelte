<script lang="ts">
import { page } from "$app/state";
import icons from "#lib/templates/icons.json";
import { siteFor } from "#lib/templates/preview-site.ts";
import { slotsFor } from "#lib/templates/slots.ts";
import type { Snippet } from "svelte";
import type { LayoutData } from "./$types";

let { data, children }: { data: LayoutData; children: Snippet } = $props();

// The template's own Layout slot is the whole chrome; docvia.dev only adds the way back.
const Layout = $derived(slotsFor(data.template.id).Layout);
const site = $derived(siteFor(data.template.id));
const current = $derived(page.url.pathname.replace(/\/$/, "") || "/");
</script>

<Layout
	{site}
	{icons}
	tree={data.tree}
	{current}
	searchUrl="/api/templates/{data.template.id}/search"
	themeStorageKey="docvia-theme"
>
	{@render children()}
</Layout>

<a
	href="/templates"
	class="fixed bottom-4 left-4 z-50 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-medium text-canvas shadow-(--overlay-shadow) transition-transform hover:-translate-y-0.5"
>
	<span aria-hidden="true">←</span> Exit {data.template.name} preview
</a>
