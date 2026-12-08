<script lang="ts">
	import type { ContextualOption } from '@docvia/core/site';
	import {
		SplitButton,
		SplitButtonAction,
		SplitButtonContent,
		SplitButtonItem,
		SplitButtonMenu,
		SplitButtonTrigger,
	} from '../vendor/ui/split-button/index.js';

	let { markdownUrl, options = ['copy', 'view'] }: { markdownUrl: string; options?: readonly ContextualOption[] } = $props();
	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	const prompt = () => encodeURIComponent(`Read ${location.origin}${markdownUrl} so I can ask questions about it.`);
	const LINKS: Partial<Record<ContextualOption, { label: string; href: () => string }>> = {
		view: { label: 'View as Markdown', href: () => markdownUrl },
		chatgpt: { label: 'Open in ChatGPT', href: () => `https://chatgpt.com/?q=${prompt()}` },
		claude: { label: 'Open in Claude', href: () => `https://claude.ai/new?q=${prompt()}` },
		perplexity: { label: 'Open in Perplexity', href: () => `https://www.perplexity.ai/search?q=${prompt()}` },
	};
	const links = $derived(options.flatMap((o) => LINKS[o] ?? []));

	async function copy() {
		try {
			const res = await fetch(markdownUrl);
			await navigator.clipboard.writeText(await res.text());
			copied = true;
			clearTimeout(timer);
			timer = setTimeout(() => (copied = false), 1600);
		} catch {
			// Clipboard blocked or offline: "View as Markdown" still works.
		}
	}
</script>

{#snippet glyph()}
	<svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
		{#if copied}
			<path d="m3.5 8.5 3 3 6-7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
		{:else}
			<rect x="5.5" y="5.5" width="8" height="8" rx="1.8" stroke="currentColor" stroke-width="1.4" />
			<path d="M10.5 3.5V3a1 1 0 0 0-1-1H3.5a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
		{/if}
	</svg>
{/snippet}

{#if links.length > 0}
	<SplitButton variant="secondary" size="sm">
		<SplitButtonAction onclick={copy} class="min-w-[7.5rem]">
			{@render glyph()}
			<span aria-live="polite">{copied ? 'Copied' : 'Copy page'}</span>
		</SplitButtonAction>
		<SplitButtonMenu>
			<SplitButtonTrigger aria-label="More page actions" />
			<SplitButtonContent class="min-w-48">
				{#each links as link (link.label)}
					<SplitButtonItem onSelect={() => window.open(link.href(), '_blank', 'noopener')}>{link.label}</SplitButtonItem>
				{/each}
			</SplitButtonContent>
		</SplitButtonMenu>
	</SplitButton>
{:else}
	<SplitButton variant="secondary" size="sm">
		<SplitButtonAction onclick={copy}>
			{@render glyph()}
			<span aria-live="polite">{copied ? 'Copied' : 'Copy page'}</span>
		</SplitButtonAction>
	</SplitButton>
{/if}
