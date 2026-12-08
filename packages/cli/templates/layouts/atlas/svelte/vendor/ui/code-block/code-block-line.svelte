<script lang="ts">
import type { HTMLAttributes } from "svelte/elements";
import { cn } from "../../cn.js";
import type { HighlightedLine } from "./lines";
import { type CodeBlockLineVariant, codeBlockLine } from "./variants";

let {
	variant = "default",
	code,
	class: classProp,
	children,
	...rest
}: HTMLAttributes<HTMLSpanElement> & {
	variant?: CodeBlockLineVariant;
	/** The line as plain text, or as highlighted tokens. When it is set, `children` is ignored. */
	code?: HighlightedLine;
} = $props();

const newline = "\n";
</script>

<!-- An empty line holds a newline so copying a selection keeps blank lines. -->
<span
	data-slot="code-block-line"
	data-variant={variant}
	class={cn(codeBlockLine({ variant }), classProp)}
	{...rest}
>
	<span data-slot="code-block-line-content" class="min-w-0">
		{#if typeof code === "string"}
			{code || newline}
		{:else if code?.length}
			{#each code as token, index (index)}
				<span style={token.style} class={token.class}>{token.content}</span>
			{/each}
		{:else if code}
			{newline}
		{:else if children}
			{@render children()}
		{:else}
			{newline}
		{/if}
	</span>
</span>
