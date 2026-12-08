<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { findTab, firstUrl, type PageTree } from '@docvia/core/source';
	import { onMount } from 'svelte';
	import type { LayoutProps } from './contract';
	import { setIcons } from './parts/icons';
	import Navbar from './parts/Navbar.svelte';
	import Search from './parts/Search.svelte';
	import Sidebar from './parts/Sidebar.svelte';
	import { Button } from './vendor/ui/button/index.js';
	import { Sheet, SheetContent, SheetTitle } from './vendor/ui/sheet/index.js';
	import './atlas.css';

	let { site, icons, tree, current, searchUrl, themeStorageKey = 'atlas-theme', children }: LayoutProps = $props();

	setIcons(() => icons);
	let menuOpen = $state(false);
	let bannerOpen = $state(true);
	let theme = $state<'light' | 'dark'>('light');
	afterNavigate(() => (menuOpen = false));
	onMount(() => {
		theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
	});

	function setTheme(next: 'light' | 'dark') {
		theme = next;
		document.documentElement.dataset.theme = next;
		try {
			localStorage.setItem(themeStorageKey, next);
		} catch {}
	}

	// Tabs are the tree's root folders (from `site.navigation.tabs`); without them there is one sidebar.
	const isTab = (n: PageTree.Node) => (n.type === 'folder' && n.root) || n.type === 'page';
	const hasTabs = $derived(tree.children.some((n) => n.type === 'folder' && n.root));
	const tabs = $derived(hasTabs ? tree.children.filter(isTab) : []);
	const activeTab = $derived(hasTabs ? (findTab(tree, current) ?? tabs.find((n) => n.type === 'folder')) : undefined);
	const sidebar = $derived(activeTab?.type === 'folder' ? activeTab.children : tree.children);

	const pagesOf = (nodes: PageTree.Node[]): Array<{ title: string; url: string }> =>
		nodes.flatMap((n) =>
			n.type === 'page' ? [{ title: n.name, url: n.url }] : n.type === 'folder' ? pagesOf(n.index ? [n.index, ...n.children] : n.children) : [],
		);
	const suggestions = $derived(pagesOf(sidebar));

	// `site.theme` overrides baby-ui's tokens. One step more specific than vendor/baby-ui.css, and on
	// :root, so portaled menus and dialogs pick it up too.
	const RADIUS = { none: '0rem', sm: '0.375rem', md: '0.5rem', lg: '0.75rem' };
	const themeStyle = $derived.by(() => {
		const t = site?.theme;
		if (!t) return '';
		const light = t.colors.light ?? t.colors.primary;
		const dark = t.colors.dark ?? t.colors.primary;
		const rules = [
			`--primary: ${light}; --ring: ${light}`,
			t.radius && `--radius: ${RADIUS[t.radius]}`,
			t.fonts?.body && `--font-body: ${t.fonts.body}`,
			t.fonts?.heading && `--font-heading: ${t.fonts.heading}`,
			t.fonts?.mono && `--font-mono: ${t.fonts.mono}`,
		].filter(Boolean);
		const css = `:root:root:has(.atlas){${rules.join(';')}}:root:root[data-theme="dark"]:has(.atlas){--primary:${dark};--ring:${dark}}`;
		return `<style>${css.replaceAll('<', '')}</style>`;
	});

	// Runs before first paint, so a dark-mode reader never sees a light flash.
	const themeScript = $derived.by(() => {
		const appearance = site?.theme?.appearance;
		const stored = appearance?.strict ? 'null' : `localStorage.getItem(${JSON.stringify(themeStorageKey)})`;
		const fallback = JSON.stringify(appearance?.default ?? 'system');
		return `<script>(()=>{try{var s=${stored};var d=${fallback};document.documentElement.dataset.theme=s||(d==="system"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):d)}catch(e){}})()</` + 'script>';
	});
</script>

<svelte:head>
	{@html themeScript}
	{@html themeStyle}
	{#if site?.favicon}<link rel="icon" href={site.favicon} />{/if}
</svelte:head>

<div class="atlas min-h-dvh bg-background text-[15px] leading-normal text-foreground">
	{#if site?.banner && bannerOpen}
		<div class="relative flex min-h-10 items-center justify-center bg-card px-12 py-2 text-center text-sm text-foreground/80">
			{site.banner.content}
			{#if site.banner.dismissible}
				<Button variant="ghost" size="icon-sm" aria-label="Dismiss" onclick={() => (bannerOpen = false)} class="absolute right-2 text-muted-foreground">
					<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
				</Button>
			{/if}
		</div>
	{/if}

	<Navbar {site} {tabs} active={activeTab} {theme} onTheme={setTheme} onmenu={() => (menuOpen = true)}>
		{#snippet search()}
			{#if searchUrl}<Search url={searchUrl} {suggestions} storageKey={themeStorageKey} />{/if}
		{/snippet}
	</Navbar>

	<div class="mx-auto flex max-w-[90rem] px-4 lg:px-6">
		<aside class="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-60 shrink-0 overflow-y-auto pt-5 pr-5 pb-10 [scrollbar-width:thin] lg:block">
			<Sidebar nodes={sidebar} {current} />
		</aside>
		<main id="main" tabindex="-1" class="min-w-0 flex-1 outline-none">
			{@render children()}
		</main>
	</div>

	<Sheet bind:open={menuOpen}>
		<SheetContent side="left" class="w-[min(20rem,85vw)]">
			<SheetTitle class="sr-only">Navigation</SheetTitle>
			{#if tabs.length > 0}
				<nav aria-label="Sections" class="flex flex-col gap-0.5">
					{#each tabs as tab (tab.name)}
						<a
							href={tab.type === 'page' ? tab.url : firstUrl(tab)}
							aria-current={tab === activeTab ? 'page' : undefined}
							class={[
								'flex h-9 items-center rounded-lg px-3 text-sm transition-colors',
								tab === activeTab ? 'bg-foreground/[0.06] font-medium' : 'text-foreground/70 hover:bg-foreground/[0.04]',
							]}
						>
							{tab.name}
						</a>
					{/each}
				</nav>
			{/if}
			<div class="mt-4">
				<Sidebar nodes={sidebar} {current} onNavigate={() => (menuOpen = false)} />
			</div>
		</SheetContent>
	</Sheet>
</div>
