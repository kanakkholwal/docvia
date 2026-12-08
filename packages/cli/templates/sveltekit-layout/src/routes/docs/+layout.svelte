<script lang="ts">
	import { page } from '$app/state';
	import { icons, site } from 'virtual:docvia/site';
	import Layout from './_template/Layout.svelte';
	import type { LayoutProps } from './$types';

	// Template-agnostic: `_template/` is the layout `docvia init --template` wrote; swap the folder to restyle.
	let { data, children }: LayoutProps = $props();
	const current = $derived(page.url.pathname.replace(/\/$/, '') || '/');
</script>

<Layout {site} {icons} tree={data.tree} {current} searchUrl="/api/search">
	{@render children()}
</Layout>
