<script lang="ts">
import { siteFor } from "#lib/templates/preview-site.ts";
import { slotsFor } from "#lib/templates/slots.ts";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();

const id = $derived(data.template.id);
const site = $derived(siteFor(id));
const Home = $derived(slotsFor(id).Home);
const Page = $derived(slotsFor(id).Page);
const home = $derived(data.isIndex ? site.home : undefined);
</script>

<svelte:head>
	<title>{data.title} · {data.template.name} template · docvia</title>
	<meta name="robots" content="noindex" />
</svelte:head>

{#if home}
	<Home {site} {home} />
{:else}
	<Page {site} page={{ ...data, markdownUrl: `${data.url}/page.md` }} />
{/if}
