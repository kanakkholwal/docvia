<script lang="ts">
	import { site } from 'virtual:docvia/site';
	import Home from '../_template/Home.svelte';
	import Page from '../_template/Page.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const home = $derived(data.isIndex ? site?.home : undefined);
</script>

<svelte:head>
	<title>{data.title} · {site?.name ?? 'Docs'}</title>
	{#if data.description}<meta name="description" content={data.description} />{/if}
</svelte:head>

{#if home}
	<Home {site} {home} />
{:else}
	<Page {site} page={{ ...data, markdownUrl: `${data.url.replace(/\/$/, '')}/page.md` }} />
{/if}
