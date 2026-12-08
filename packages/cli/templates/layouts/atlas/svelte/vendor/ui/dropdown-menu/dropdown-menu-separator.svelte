<script lang="ts">
import type { HTMLAttributes } from "svelte/elements";
import { cn } from "../../cn.js";

let { class: classProp, ...rest }: { class?: string } & HTMLAttributes<HTMLHRElement> =
	$props();
</script>

<hr
	{...rest}
	data-slot="dropdown-menu-separator"
	class={cn("-mx-1 my-1 h-[0.5px] border-0 bg-foreground/[0.06] dark:bg-foreground/[0.08]", classProp)}
/>
