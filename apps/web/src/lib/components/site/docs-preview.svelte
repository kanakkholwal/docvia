<script lang="ts">
// The hero's payoff: the page `docvia init` produced. Real words only on what the story is
// about (URL, the open page, its title); everything else is placeholder bars.
let { class: className = "" }: { class?: string } = $props();

const nav = [{ label: "Getting started", active: true }, { label: "Configuration" }, 62, 48, 70];
const prose = [96, 88, 92, 64];
const more = [90, 84, 52];
const toc = [70, 54, 62];
</script>

<div aria-hidden="true" class="overflow-hidden rounded-xl bg-card shadow-(--overlay-shadow) {className}">
	<div class="flex h-10 items-center justify-center px-3">
		<span class="rounded-md bg-ink/[0.05] px-3 py-1 text-[11px] text-muted">localhost:5173/docs</span>
	</div>
	<div class="grid grid-cols-[8.5rem_minmax(0,1fr)_4.5rem] gap-5 px-4 pt-2 pb-6">
		<div class="flex flex-col gap-1">
			{#each nav as item}
				{#if typeof item === "number"}
					<span class="flex h-7 items-center px-2"><span class="h-1.5 rounded-full bg-ink/10" style="width: {item}%"></span></span>
				{:else}
					<span class="flex h-7 items-center rounded-md px-2 text-xs {item.active ? 'bg-ink/[0.06] font-medium text-ink' : 'text-muted'}">{item.label}</span>
				{/if}
			{/each}
		</div>
		<div class="flex min-w-0 flex-col pt-1">
			<div class="text-xl font-semibold tracking-tight text-ink">Getting started</div>
			<span class="mt-2.5 h-2 w-3/4 rounded-full bg-ink/[0.08]"></span>
			<div class="mt-5 flex flex-col gap-2.5">
				{#each prose as w}<span class="h-1.5 rounded-full bg-ink/10" style="width: {w}%"></span>{/each}
			</div>
			<div class="mt-5 flex flex-col gap-2 rounded-lg bg-ink/[0.04] p-3">
				<span class="h-1.5 w-1/2 rounded-full bg-brand-ink/40"></span>
				<span class="h-1.5 w-2/3 rounded-full bg-ink/10"></span>
			</div>
			<div class="mt-5 flex flex-col gap-2.5">
				{#each more as w}<span class="h-1.5 rounded-full bg-ink/10" style="width: {w}%"></span>{/each}
			</div>
		</div>
		<div class="flex flex-col gap-2.5 pt-2">
			{#each toc as w}<span class="h-1 rounded-full bg-ink/[0.08]" style="width: {w}%"></span>{/each}
		</div>
	</div>
</div>
