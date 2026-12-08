<script lang="ts">
import { external } from "#lib/links.ts";
import Github from "#lib/components/icons/github.svelte";
import DocsPreview from "#lib/components/site/docs-preview.svelte";
import InitTerminal from "#lib/components/site/init-terminal.svelte";
import { ShimmerText } from "#lib/components/text/shimmer-text/index.ts";
import { TextLoop } from "#lib/components/text/text-loop/index.ts";
import { Button } from "#lib/components/ui/button/index.ts";
import { ArrowRight } from "@lucide/svelte";
import { siCloudflare, siNextdotjs, siSvelte, siTanstack } from "simple-icons";

const REPO = "https://github.com/kanakkholwal/docvia";
const lines = [
	{ words: ["Markdown", "docs,"], pixel: false },
	{ words: ["built", "into", "your", "app."], pixel: true },
];
const hosts = [
	{ name: "Next.js", path: siNextdotjs.path },
	{ name: "SvelteKit", path: siSvelte.path },
	{ name: "TanStack Start", path: siTanstack.path },
];
</script>

{#snippet arrow(cls: string)}
	<span class="icon-roll {cls}" aria-hidden="true">
		<span><ArrowRight class="size-full" /><ArrowRight class="-ml-[100%] size-full -translate-x-full" /></span>
	</span>
{/snippet}

<section class="mx-auto max-w-page px-5 pt-16 sm:px-10 sm:pt-24 lg:px-16">
	<div class="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-end lg:gap-16">
		<div class="flex flex-col">
			<h1 class="font-display text-5xl leading-[1.04] tracking-tighter text-ink sm:text-6xl xl:text-7xl">
				{#each lines as line, l}
					<span class="block {line.pixel ? 'font-pixel tracking-normal' : ''}">
						{#each line.words as word, w}
							<span class="word {line.pixel && w >= 2 ? 'text-brand-ink' : ''}" style="--i: {l * 2 + w}"
								>{word}</span
							>{" "}
						{/each}
					</span>
				{/each}
			</h1>

			<p class="rise mt-7 max-w-xl text-lg text-body sm:text-xl" style="--i: 5">
				Collections, a page tree, typed frontmatter and search,
				<span class="whitespace-nowrap"
					>compiled into <TextLoop items={["Next.js", "SvelteKit", "TanStack Start"]} intervalMs={2400} class="font-pixel text-ink" /></span
				>
			</p>

			<div class="rise mt-9 flex flex-wrap items-center gap-3" style="--i: 6">
				<Button href="/docs/getting-started" size="lg" class="group" data-track="cta_click" data-track-location="hero">
					Get started
					{@render arrow("size-4")}
				</Button>
				<Button href={REPO} {...external(REPO)} variant="secondary" size="lg" data-track="github_click" data-track-location="hero">
					<Github />
					GitHub
				</Button>
			</div>

			<div class="rise mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted" style="--i: 7">
				<span>Works with</span>
				{#each hosts as host}
					<span class="inline-flex items-center gap-1.5 text-body">
						<svg viewBox="0 0 24 24" class="size-3.5 fill-current" aria-hidden="true"><path d={host.path} /></svg>
						{host.name}
					</span>
				{/each}
			</div>
		</div>

		<!-- Promo card: the one place the hero points past itself, to the Workers numbers. -->
		<a
			href="/#workers"
			class="rise group flex items-center gap-4 rounded-2xl bg-card p-2 pr-5 shadow-(--surface-shadow) transition-[background-color,scale] duration-(--duration-fast) hover:bg-ink/[0.04] active:scale-(--press-scale)"
			style="--i: 7"
		>
			<span class="grid size-14 shrink-0 place-items-center rounded-lg bg-[#f38020] text-white">
				<svg viewBox="0 0 24 24" class="size-7 fill-current" aria-hidden="true"><path d={siCloudflare.path} /></svg>
			</span>
			<span class="flex min-w-0 flex-col gap-1">
				<span class="font-medium text-ink">
					<ShimmerText text="Built for Cloudflare Workers" as="span" />
				</span>
				<span class="text-sm text-muted">Deployed, measured and replayable</span>
			</span>
			{@render arrow("ml-auto size-4 shrink-0 text-muted transition-colors group-hover:text-ink")}
		</a>
	</div>

	<!-- Product stage: the terminal runs `docvia init`; the page it produced straddles its quiet right
	     side. Only the terminal fades, at its foot (stageshow: fade crop + overlapping windows). -->
	<div class="rise relative mt-16 sm:mt-20" style="--i: 8">
		<div class="hero-fade lg:w-[68%]">
			<InitTerminal />
		</div>
		<DocsPreview class="absolute top-16 right-0 hidden w-[44%] lg:block" />
	</div>
</section>

<style>
	/* The window dissolves into the page over its last third, so the crop never cuts a line. */
	.hero-fade {
		mask-image: linear-gradient(to bottom, black 66%, transparent);
	}
</style>
