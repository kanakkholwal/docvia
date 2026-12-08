<script lang="ts">
import type { HTMLAttributes } from "svelte/elements";
import { cn } from "../../cn.js";
import { type CodeBlockSize, type CodeBlockVariant, codeBlock } from "./variants";
import { setCodeBlock } from "./context";

/** Code, terminal output, logs and diffs: compose a header, the content and a footer. */
let {
	variant = "default",
	size = "default",
	class: classProp,
	children,
	...rest
}: HTMLAttributes<HTMLDivElement> & {
	variant?: CodeBlockVariant;
	size?: CodeBlockSize;
} = $props();

const styles = $derived(codeBlock({ variant, size }));
setCodeBlock({
	get styles() {
		return styles;
	},
});
</script>

<div
	data-slot="code-block"
	data-variant={variant}
	data-size={size}
	class={cn(styles.root(), classProp)}
	{...rest}
>
	{@render children?.()}
</div>
