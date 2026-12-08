<script lang="ts">
	import type { SiteConfig } from '@docvia/core/site';
	import { firstUrl, type PageTree } from '@docvia/core/source';
	import type { Snippet } from 'svelte';
	import { Button } from '../vendor/ui/button/index.js';
	import { ThemeToggle } from '../vendor/ui/theme-toggle/index.js';
	import Icon from './Icon.svelte';

	let {
		site,
		tabs,
		active,
		theme,
		onTheme,
		onmenu,
		search,
	}: {
		site: SiteConfig | undefined;
		tabs: PageTree.Node[];
		active?: PageTree.Node;
		theme: 'light' | 'dark';
		onTheme: (theme: 'light' | 'dark') => void;
		onmenu: () => void;
		search?: Snippet;
	} = $props();

	const hrefOf = (node: PageTree.Node) =>
		node.type === 'page' ? node.url : node.type === 'folder' ? (firstUrl(node) ?? '#') : '#';
	const strict = $derived(site?.theme?.appearance?.strict === true);
</script>

<header class="sticky top-0 z-30 bg-background/85 backdrop-blur-md backdrop-saturate-150">
	<div class="mx-auto flex h-14 max-w-[90rem] items-center gap-2 px-4 lg:px-6">
		<Button variant="ghost" size="icon" aria-label="Open navigation" onclick={onmenu} class="-ml-2 lg:hidden">
			<svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
				<path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
			</svg>
		</Button>

		<a href={site?.logo?.href ?? '/'} class="flex shrink-0 items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring">
			{#if site?.logo}
				<img src={site.logo.light} alt={site.name} class="h-6 w-auto dark:hidden" />
				<img src={site.logo.dark ?? site.logo.light} alt="" class="hidden h-6 w-auto dark:block" />
			{:else}
				<span class="text-[15px] font-semibold tracking-tight">{site?.name ?? 'Docs'}</span>
			{/if}
			{#if site?.navbar?.label}
				<span class="text-[15px] text-muted-foreground">{site.navbar.label}</span>
			{/if}
		</a>

		{#if tabs.length > 0}
			<nav aria-label="Sections" class="ml-5 hidden items-center gap-0.5 lg:flex">
				{#each tabs as tab (tab.name)}
					{@const external = tab.type === 'page' && tab.external}
					{@const current = tab === active}
					<a
						href={hrefOf(tab)}
						aria-current={current ? 'page' : undefined}
						target={external ? '_blank' : undefined}
						rel={external ? 'noreferrer' : undefined}
						class={[
							'flex h-8 items-center gap-2 rounded-lg px-3 text-sm outline-none transition-colors duration-(--duration-fast) focus-visible:ring-2 focus-visible:ring-ring',
							current
								? 'bg-foreground/[0.06] font-medium text-foreground'
								: 'text-foreground/70 hover:bg-foreground/[0.04] hover:text-foreground',
						]}
					>
						{#if tab.type !== 'separator' && tab.icon}<Icon icon={tab.icon} size={15} />{/if}
						{tab.name}
						{#if external}
							<svg viewBox="0 0 16 16" fill="none" aria-hidden="true" class="size-3 text-muted-foreground">
								<path d="M5.5 4.5h6v6M11.5 4.5l-7 7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
							</svg>
						{/if}
					</a>
				{/each}
			</nav>
		{/if}

		<div class="ml-auto flex items-center gap-1.5">
			{@render search?.()}
			{#each site?.navbar?.links ?? [] as link (link.href)}
				<Button variant="ghost" href={link.href} class="hidden font-normal text-foreground/70 hover:text-foreground md:inline-flex">
					{link.label}
				</Button>
			{/each}
			{#if site?.navbar?.github}
				<Button variant="ghost" size="icon" href={site.navbar.github} target="_blank" rel="noreferrer" aria-label="GitHub" class="text-muted-foreground hover:text-foreground">
					<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
						<path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0C17.3 4.6 18.3 5 18.3 5c.6 1.6.2 2.8.1 3.2.8.8 1.3 1.9 1.3 3.1 0 4.6-2.8 5.6-5.5 6 .4.3.8 1 .8 2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3" />
					</svg>
				</Button>
			{/if}
			{#if !strict}
				<ThemeToggle {theme} onThemeChange={onTheme} variant="circle" class="size-9 rounded-lg" />
			{/if}
			{#if site?.navbar?.primary}
				<Button href={site.navbar.primary.href} class="ml-1.5 hidden sm:inline-flex">
					{site.navbar.primary.label}
				</Button>
			{/if}
		</div>
	</div>
</header>
