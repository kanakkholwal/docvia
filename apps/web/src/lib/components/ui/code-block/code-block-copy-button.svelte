<script lang="ts">
import type { ComponentProps } from "svelte";
import CopyButton from "#lib/components/ui/copy-button/copy-button.svelte";

let {
	value,
	iconOnly = true,
	...rest
}: Omit<ComponentProps<typeof CopyButton>, "text"> & {
	/** What lands on the clipboard. */
	value: string;
} = $props();
</script>

<CopyButton data-slot="code-block-copy-button" text={value} {iconOnly} {...rest} />
