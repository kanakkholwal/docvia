<script lang="ts">
import type { HTMLAttributes } from "svelte/elements";
import { cn } from "../../cn.js";
import { codeLines, innerCode } from "./lines";
import CodeBlockLine from "./code-block-line.svelte";
import { codeBlockContext } from "./context";

/** The code: a `code` string, CodeBlockLine rows for diffs and tokens, or `html` from any highlighter. */
let {
	code,
	html,
	wrap = false,
	lineNumbers = false,
	startLine = 1,
	style,
	class: classProp,
	children,
	...rest
}: HTMLAttributes<HTMLPreElement> & {
	/** Plain text to render. Split into lines when `lineNumbers` is set. */
	code?: string;
	/** Pre-highlighted markup from any highlighter (Shiki, highlight.js...); replaces children. */
	html?: string;
	/** Wrap long lines instead of scrolling sideways. */
	wrap?: boolean;
	lineNumbers?: boolean;
	/** The first line's number. */
	startLine?: number;
} = $props();

const ctx = codeBlockContext();
const styles = $derived(ctx.styles);
const lines = $derived(code !== undefined && lineNumbers ? codeLines(code) : null);
</script>

{#snippet content()}
	{#if html}
		<code data-slot="code-block-code" class={styles.html()}>{@html innerCode(html)}</code>
	{:else}
		<code data-slot="code-block-code" class={styles.code()}>
			{#if lines}
				{#each lines as line, index (index)}
					<CodeBlockLine code={line} />
				{/each}
			{:else if code !== undefined}
				{code}
			{:else}
				{@render children?.()}
			{/if}
		</code>
	{/if}
{/snippet}

<!-- Whitespace inside a <pre> renders, so its content is a snippet defined outside it. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<pre
	data-slot="code-block-content"
	data-wrap={wrap || undefined}
	data-numbered={lineNumbers || undefined}
	dir="ltr"
	tabindex={0}
	style="counter-reset: line {startLine - 1};{style ?? ''}"
	class={cn(styles.content(), classProp)}
	{...rest}>{@render content()}</pre>
