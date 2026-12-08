<script lang="ts">
	import type { HomeProps } from './contract';
	import Icon from './parts/Icon.svelte';
	import { Card } from './vendor/ui/card/index.js';

	// The docs index when `site.home` is set: a hero, then each section by `type`.
	let { home }: HomeProps = $props();

	const link =
		'group block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring';
</script>

{#snippet arrow()}
	<svg viewBox="0 0 16 16" fill="none" aria-hidden="true" class="size-3.5 transition-transform duration-(--duration-fast) group-hover:translate-x-0.5">
		<path d="M3.5 8h9M9 4.5 12.5 8 9 11.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
	</svg>
{/snippet}

<div class="max-w-5xl pt-10 pb-20 lg:pl-6">
	{#if home.hero}
		<header class="relative mb-12 max-w-2xl">
			{#if home.hero.decoration === 'streaks'}
				<div aria-hidden="true" class="pointer-events-none absolute -top-24 -left-24 -z-10 size-[28rem] rounded-full bg-primary/10 blur-3xl"></div>
			{/if}
			<h1 class="text-3xl font-semibold tracking-[-0.025em] text-balance sm:text-4xl">{home.hero.title}</h1>
			{#if home.hero.description}
				<p class="mt-4 text-lg text-pretty text-muted-foreground">{home.hero.description}</p>
			{/if}
		</header>
	{/if}

	{#each home.sections ?? [] as section, i (i)}
		<section class="mt-12 first:mt-0">
			{#if section.title || (section.type === 'links' && section.all)}
				<div class="mb-5 flex items-baseline justify-between gap-4">
					{#if section.title}<h2 class="text-lg font-semibold tracking-tight">{section.title}</h2>{/if}
					{#if section.type === 'links' && section.all}
						<a href={section.all.href} class="group inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground">
							{section.all.label}{@render arrow()}
						</a>
					{/if}
				</div>
			{/if}

			{#if section.type === 'cards'}
				<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
					{#each section.items as item, j (j)}
						<a href={item.href} class={link}>
							<Card interactive class="h-full gap-0 px-4 py-4">
								<span class="mb-5 flex size-9 items-center justify-center rounded-lg bg-background text-foreground shadow-(--button-shadow)">
									<Icon icon={item.icon} size={18} />
								</span>
								<span class="font-medium">{item.title}</span>
								{#if item.description}<span class="mt-1 text-sm text-pretty text-muted-foreground">{item.description}</span>{/if}
							</Card>
						</a>
					{/each}
				</div>
			{:else if section.type === 'links'}
				<div class="grid gap-x-8 gap-y-1 sm:grid-cols-2">
					{#each section.items as item, j (j)}
						<a href={item.href} class="{link} flex items-start gap-3 px-3 py-3 transition-colors hover:bg-foreground/[0.04]">
							<span class="mt-0.5 text-muted-foreground"><Icon icon={item.icon} size={18} /></span>
							<span class="min-w-0">
								<span class="block font-medium">{item.title}</span>
								{#if item.description}<span class="mt-0.5 block text-sm text-muted-foreground">{item.description}</span>{/if}
							</span>
						</a>
					{/each}
				</div>
			{:else if section.type === 'list'}
				<div class="flex flex-col">
					{#each section.items as item, j (j)}
						<a href={item.href} class="{link} flex items-center gap-4 px-3 py-3 transition-colors hover:bg-foreground/[0.04]">
							<span class="w-48 shrink-0 font-medium">{item.title}</span>
							<span class="min-w-0 flex-1 truncate text-sm text-muted-foreground">{item.description ?? ''}</span>
							<span class="text-muted-foreground">{@render arrow()}</span>
						</a>
					{/each}
				</div>
			{:else if section.type === 'support'}
				<div class="grid gap-3 sm:grid-cols-2">
					{#each section.items as item, j (j)}
						<a href={item.href} class={link}>
							<Card interactive class="h-full gap-0 px-4 py-4">
								<span class="flex items-center gap-2.5 font-medium">
									<span class="text-muted-foreground"><Icon icon={item.icon} size={18} /></span>
									{item.title}
								</span>
								{#if item.description}<span class="mt-1.5 text-sm text-pretty text-muted-foreground">{item.description}</span>{/if}
								<span class="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">{item.label}{@render arrow()}</span>
							</Card>
						</a>
					{/each}
				</div>
			{/if}
		</section>
	{/each}
</div>
