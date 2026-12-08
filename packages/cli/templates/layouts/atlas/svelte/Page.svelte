<script lang="ts">
	import { Renderer } from '@docvia/core/svelte';
	import type { PageProps } from './contract';
	import CopyPage from './parts/CopyPage.svelte';
	import { registry } from './registry';
	import { TableOfContents } from './vendor/ui/table-of-contents/index.js';

	let { site, page }: PageProps = $props();

	const toc = $derived.by(() => {
		if (site?.toc?.enabled === false) return [];
		const depth = site?.toc?.depth ?? 3;
		return page.toc
			.filter((item) => item.depth >= 2 && item.depth <= depth)
			.map((item) => ({ id: item.url.replace(/^#/, ''), label: item.title, depth: (item.depth >= 3 ? 3 : 2) as 2 | 3 }));
	});
</script>

<div class="flex gap-10 xl:gap-14">
	<article class="min-w-0 max-w-3xl flex-1 pt-8 pb-20 lg:pl-6">
		<header class="mb-8">
			<div class="flex items-start justify-between gap-6">
				<h1 class="text-[1.75rem] leading-tight font-semibold tracking-[-0.02em] text-balance">{page.title}</h1>
				{#if page.markdownUrl}
					<div class="hidden shrink-0 pt-1.5 sm:block">
						<CopyPage markdownUrl={page.markdownUrl} options={site?.contextual?.options} />
					</div>
				{/if}
			</div>
			{#if page.description}
				<p class="mt-2 text-base text-pretty text-muted-foreground">{page.description}</p>
			{/if}
		</header>
		<div class="atlas-prose">
			<Renderer nodes={page.content} {registry} />
		</div>
	</article>
	{#if toc.length > 0}
		<aside class="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-52 shrink-0 overflow-y-auto pt-9 pb-10 xl:block">
			<p class="mb-3 text-xs font-medium text-muted-foreground">On this page</p>
			<TableOfContents items={toc} size="sm" scrollOffset={76} />
		</aside>
	{/if}
</div>
