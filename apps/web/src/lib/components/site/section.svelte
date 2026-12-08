<script lang="ts">
import { cn } from "#lib/cn.ts";
import type { Snippet } from "svelte";

type Props = {
	id?: string;
	title: string;
	description?: string;
	action?: Snippet;
	class?: string;
	children: Snippet;
};

let { id, title, description, action, class: className, children }: Props = $props();
</script>

<section
	{id}
	aria-labelledby={id ? `${id}-title` : undefined}
	class={cn("rise scroll-mt-24", className)}
>
	<div class="mb-10 flex min-h-8 items-end justify-between gap-4 sm:mb-12">
		<div class="flex min-w-0 flex-col gap-3">
			<h2 id={id ? `${id}-title` : undefined} class="font-pixel text-3xl text-ink sm:text-4xl">{title}</h2>
			{#if description}
				<p class="max-w-xl text-base text-pretty text-muted sm:text-lg">{description}</p>
			{/if}
		</div>
		{#if action}<div class="shrink-0">{@render action()}</div>{/if}
	</div>
	{@render children()}
</section>
