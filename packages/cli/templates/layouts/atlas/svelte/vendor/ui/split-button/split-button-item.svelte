<script lang="ts">
import type { ComponentProps } from "svelte";
import DropdownMenuItem from "../dropdown-menu/dropdown-menu-item.svelte";
import { cn } from "../../cn.js";
import { splitButtonState } from "./context";

let { class: classProp, ...rest }: ComponentProps<typeof DropdownMenuItem> = $props();
const group = splitButtonState();
</script>

<DropdownMenuItem {...rest} class={cn(group.styles.item(), classProp)} />
