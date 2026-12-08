<script lang="ts">
import type { HTMLAttributes } from "svelte/elements";
import { cn } from "../../cn.js";
import { codeBlockContext } from "./context";

/** Buttons at the header's end, or floating over the code when placed directly in CodeBlock. */
let { class: classProp, children, ...rest }: HTMLAttributes<HTMLDivElement> = $props();
const ctx = codeBlockContext();
const styles = $derived(ctx.styles);
</script>

<div data-slot="code-block-actions" class={cn(styles.actions(), classProp)} {...rest}>
	{@render children?.()}
</div>
