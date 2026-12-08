<script lang="ts">
import { type SnippetName, snippets } from "#lib/snippets.ts";
import { cn } from "#lib/utils.ts";
import CopyButton from "#lib/components/ui/copy-button/copy-button.svelte";
import { highlighted } from "virtual:docvia-snippets";

type Props = {
	name: SnippetName;
	/** Filename shown above the code. Omit for a bare block. */
	filename?: string;
	class?: string;
};
let { name, filename, class: className }: Props = $props();

const html = $derived(highlighted[name]);
const meta = $derived(snippets[name]);
</script>

<!-- The well: filename on the tinted rim, code on the inset surface; no rules between them. -->
<div class={cn("overflow-hidden rounded-2xl bg-well-rim p-1", className)}>
	{#if filename}
		<div class="flex items-center justify-between gap-2 py-1 pr-1 pl-3 text-xs text-ink">
			<span class="truncate">{filename}</span>
			<CopyButton text={meta.code} iconOnly class="bg-transparent" />
		</div>
	{/if}
	<!-- Shiki output, generated at build time by vite-plugin-snippets. -->
	<div class="code-sample overflow-x-auto rounded-xl bg-canvas p-5 text-[13px] leading-[1.6]">
		{@html html}
	</div>
</div>

<style>
	/* Shiki emits both palettes as custom properties per token; pick the side
	   that matches the active theme so switching costs no re-highlight. */
	.code-sample :global(pre) {
		margin: 0;
		background: transparent !important;
	}

	.code-sample :global(code) {
		font-family: var(--font-mono);
		display: block;
	}

	.code-sample :global(span) {
		color: var(--shiki-light);
	}

	:global([data-theme="dark"]) .code-sample :global(span) {
		color: var(--shiki-dark);
	}
</style>
