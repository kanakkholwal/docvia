<script lang="ts">
	import { cn } from '../vendor/cn.js';
	import { getIcons } from './icons';

	// `lucide:`/`si:` refs arrive as SVG markup resolved at build time; paths and URLs load as images.
	let { icon, size = 16, class: className }: { icon?: string; size?: number; class?: string } = $props();

	const icons = getIcons();
	const svg = $derived(icon ? icons()[icon] : undefined);
	const src = $derived(icon && !svg && /^(\/|\.\.?\/|https?:\/\/)/.test(icon) ? icon : undefined);
</script>

{#if svg}
	<span
		aria-hidden="true"
		class={cn('inline-flex shrink-0 [&>svg]:size-full', className)}
		style:width="{size}px"
		style:height="{size}px"
	>
		{@html svg}
	</span>
{:else if src}
	<img {src} alt="" width={size} height={size} class={cn('shrink-0', className)} />
{/if}
