<script lang="ts">
	import { goto } from '$app/navigation';
	import { Button } from '../vendor/ui/button/index.js';
	import {
		Command,
		CommandDialog,
		CommandEmpty,
		CommandFooter,
		CommandGroup,
		CommandHeader,
		CommandHint,
		CommandInput,
		CommandItem,
		CommandList,
	} from '../vendor/ui/command/index.js';
	import { Shortcut } from '../vendor/ui/shortcut/index.js';

	// Queries the search endpoint (`?query=`) as the reader types; an empty field lists recent picks,
	// or the current section's pages on a first visit.
	let {
		url,
		suggestions,
		storageKey,
	}: {
		url: string;
		suggestions: Array<{ title: string; url: string }>;
		storageKey: string;
	} = $props();

	interface Result {
		url?: string;
		pageTitle: string;
		sectionTitle: string;
	}

	let open = $state(false);
	let query = $state('');
	let results = $state<Result[]>([]);
	let loading = $state(false);
	let recent = $state<Array<{ title: string; url: string }>>([]);
	let timer: ReturnType<typeof setTimeout> | undefined;
	const recentKey = $derived(`${storageKey}-recent`);

	// Sections grouped under their page, in ranking order of each page's best hit.
	const groups = $derived.by(() => {
		const byPage = new Map<string, Result[]>();
		for (const r of results) {
			if (!r.url) continue;
			byPage.set(r.pageTitle, [...(byPage.get(r.pageTitle) ?? []), r]);
		}
		return [...byPage];
	});

	function show() {
		try {
			recent = JSON.parse(localStorage.getItem(recentKey) ?? '[]');
		} catch {
			recent = [];
		}
		open = true;
	}

	function search(value: string) {
		query = value;
		clearTimeout(timer);
		if (!value.trim()) {
			results = [];
			loading = false;
			return;
		}
		loading = true;
		timer = setTimeout(async () => {
			try {
				const res = await fetch(`${url}?query=${encodeURIComponent(value)}&limit=12`);
				if (value === query) results = res.ok ? await res.json() : [];
			} finally {
				if (value === query) loading = false;
			}
		}, 120);
	}

	function pick(title: string, href: string) {
		const next = [{ title, url: href }, ...recent.filter((r) => r.url !== href)].slice(0, 5);
		try {
			localStorage.setItem(recentKey, JSON.stringify(next));
		} catch {}
		open = false;
		search('');
		goto(href);
	}

	const idle = $derived(recent.length > 0 ? { heading: 'Recent', items: recent } : { heading: 'Suggested', items: suggestions.slice(0, 6) });
</script>

<Button
	variant="secondary"
	onclick={show}
	aria-label="Search docs"
	class="h-9 w-9 justify-center px-0 text-muted-foreground md:w-60 md:justify-start md:px-3"
>
	<svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
		<circle cx="7.2" cy="7.2" r="4.2" stroke="currentColor" stroke-width="1.4" />
		<path d="m10.4 10.4 3 3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
	</svg>
	<span class="hidden flex-1 text-left font-normal md:block">Search docs</span>
	<Shortcut shortcut="mod+k" size="sm" variant="ghost" class="hidden md:inline-flex" />
</Button>

<CommandDialog bind:open variant="framed" label="Search docs" description="Search pages and sections">
	<Command shouldFilter={false}>
		<CommandHeader>Search docs</CommandHeader>
		<CommandInput placeholder="Search docs" value={query} oninput={(e) => search(e.currentTarget.value)} />
		<CommandList>
			{#if query.trim()}
				{#if !loading}<CommandEmpty>No results for "{query}".</CommandEmpty>{/if}
				{#each groups as [page, hits] (page)}
					<CommandGroup heading={page}>
						{#each hits as hit, i (`${hit.url}-${i}`)}
							<CommandItem value={`${hit.url}-${i}`} onSelect={() => pick(hit.pageTitle, hit.url as string)}>
								<span class="truncate">{hit.sectionTitle || hit.pageTitle}</span>
							</CommandItem>
						{/each}
					</CommandGroup>
				{/each}
			{:else if idle.items.length > 0}
				<CommandGroup heading={idle.heading}>
					{#each idle.items as item (item.url)}
						<CommandItem value={item.url} onSelect={() => pick(item.title, item.url)}>
							<span class="truncate">{item.title}</span>
						</CommandItem>
					{/each}
				</CommandGroup>
			{/if}
		</CommandList>
		<CommandFooter>
			<CommandHint keys={['↑', '↓']}>Move</CommandHint>
			<CommandHint keys={['↵']}>Open</CommandHint>
		</CommandFooter>
	</Command>
</CommandDialog>
