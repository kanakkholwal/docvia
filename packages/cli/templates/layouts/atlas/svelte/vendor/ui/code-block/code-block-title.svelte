<script lang="ts">
import type { HTMLAttributes } from "svelte/elements";
import { cn } from "../../cn.js";
import { codeBlockContext } from "./context";

let { class: classProp, children, ...rest }: HTMLAttributes<HTMLDivElement> = $props();
const ctx = codeBlockContext();
const styles = $derived(ctx.styles);
</script>

<div data-slot="code-block-title" class={cn(styles.title(), classProp)} {...rest}>
	{@render children?.()}
</div>
