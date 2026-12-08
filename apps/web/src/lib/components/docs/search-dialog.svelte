<script lang="ts">
import { goto } from "$app/navigation";
import IconRoll from "#lib/components/site/icon-roll.svelte";
import { RollText } from "#lib/components/text/roll-text/index.ts";
import { Shortcut } from "#lib/components/ui/shortcut/index.ts";
import {
	Command,
	CommandDialog,
	CommandFooter,
	CommandGroup,
	CommandHeader,
	CommandHint,
	CommandInput,
	CommandItem,
	CommandList,
} from "#lib/components/ui/command/index.ts";
import { createFetchClient, type SearchResult } from "@docvia/search";
import { FileText, Search } from "@lucide/svelte";

// Headless search: queries hit the server `/api/search` endpoint, which holds
// the Orama index in memory. No index payload is downloaded to the browser.
const searcher = createFetchClient("/api/search");

let open = $state(false);
let query = $state("");
let results = $state<SearchResult[]>([]);
let status = $state<"idle" | "searching" | "ready" | "error">("idle");

let debounce: ReturnType<typeof setTimeout>;
// Monotonic id so out-of-order /api/search responses can't overwrite newer ones.
let searchId = 0;

// Sections grouped under their page, pages in order of their best hit.
const groups = $derived.by(() => {
	const byPage = new Map<string, SearchResult[]>();
	for (const r of results) byPage.set(r.pageTitle, [...(byPage.get(r.pageTitle) ?? []), r]);
	return [...byPage];
});

function onInput(value: string) {
	query = value;
	clearTimeout(debounce);
	debounce = setTimeout(runSearch, 120);
}

async function runSearch() {
	const term = query.trim();
	if (!term) {
		results = [];
		status = "idle";
		return;
	}
	const id = ++searchId;
	status = "searching";
	try {
		const hits = await searcher.search(term, { limit: 8 });
		if (id !== searchId) return;
		results = hits;
		status = "ready";
	} catch {
		if (id !== searchId) return;
		results = [];
		status = "error";
	}
}

/** Map an indexed section back to its docs route + anchor. */
function hrefFor(r: SearchResult): string {
	const path = r.slug === "index" ? "/docs" : `/docs/${r.slug}`;
	return r.sectionId && r.sectionId !== "_top" ? `${path}#${r.sectionId}` : path;
}

const SNIPPET_RADIUS = 60;
const SNIPPET_LENGTH = 200;

function escapeRegExp(s: string): string {
	return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Excerpt centred on the first match; `split()` on the terms makes every hit its own segment.
function snippetSegments(
	content: string,
	rawQuery: string,
): { text: string; hit: boolean }[] {
	const terms = rawQuery
		.trim()
		.toLowerCase()
		.split(/\s+/)
		.filter((t) => t.length > 1);
	const collapsed = content.replace(/\s+/g, " ").trim();
	if (terms.length === 0 || !collapsed) {
		return [{ text: collapsed.slice(0, SNIPPET_LENGTH), hit: false }];
	}

	const lower = collapsed.toLowerCase();
	let first = -1;
	for (const t of terms) {
		const idx = lower.indexOf(t);
		if (idx !== -1 && (first === -1 || idx < first)) first = idx;
	}
	if (first === -1) {
		return [{ text: collapsed.slice(0, SNIPPET_LENGTH), hit: false }];
	}

	const start = Math.max(0, first - SNIPPET_RADIUS);
	const end = Math.min(collapsed.length, start + SNIPPET_LENGTH);
	let slice = collapsed.slice(start, end);
	if (start > 0) slice = `…${slice}`;
	if (end < collapsed.length) slice = `${slice}…`;

	const re = new RegExp(`(${terms.map(escapeRegExp).join("|")})`, "gi");
	return slice
		.split(re)
		.filter((part) => part.length > 0)
		.map((part) => ({ text: part, hit: terms.includes(part.toLowerCase()) }));
}

function selectResult(r: SearchResult) {
	open = false;
	query = "";
	results = [];
	status = "idle";
	void goto(hrefFor(r));
}
</script>

<!-- Trigger: search-field shape on md+, icon button on mobile -->
<button
	type="button"
	onclick={() => (open = true)}
	aria-label="Search documentation"
	class="group/roll inline-flex size-9 items-center justify-center rounded-lg text-muted transition-[color,background-color,scale] duration-(--duration-fast) hover:bg-ink/[0.06] hover:text-ink active:scale-(--press-scale-icon) md:hidden"
>
	<IconRoll icon={Search} class="size-4" />
</button>

<button
	type="button"
	onclick={() => (open = true)}
	class="group/roll hidden h-8 items-center gap-2 rounded-lg px-2 text-sm text-muted transition-[color,background-color,scale] duration-(--duration-fast) hover:bg-ink/[0.06] hover:text-ink active:scale-(--press-scale-sm) md:inline-flex"
>
	<IconRoll icon={Search} class="size-4" />
	<RollText text="Search" groupHover size="sm" class="cursor-[inherit]" />
	<Shortcut shortcut="mod+k" ontrigger={() => (open = !open)} />
</button>

<CommandDialog
	bind:open
	variant="framed"
	label="Search documentation"
	description="Search section titles and page content across the docs"
>
	<!-- The server ranks results, so the client-side filter is off. -->
	<Command shouldFilter={false}>
		<CommandHeader>Search the docs</CommandHeader>
		<CommandInput
			placeholder="Search the docs…"
			value={query}
			oninput={(e) => onInput(e.currentTarget.value)}
		/>
		<CommandList>
			{#if status === "error"}
				<p class="px-4 py-10 text-center text-sm text-muted-foreground">
					Search is unavailable right now. Please try again later.
				</p>
			{:else if status === "searching" && results.length === 0}
				<p class="px-4 py-10 text-center text-sm text-muted-foreground">Searching…</p>
			{:else if query.trim() && results.length === 0}
				<p class="px-4 py-10 text-center text-sm text-muted-foreground">
					No results for <span class="font-medium text-foreground">“{query}”</span>
				</p>
			{:else if results.length === 0}
				<p class="px-4 py-10 text-center text-sm text-muted-foreground">
					Search section titles and page content across the docs.
				</p>
			{:else}
				{#each groups as [page, hits] (page)}
					<CommandGroup heading={page}>
						{#each hits as result (result.slug + result.sectionId)}
							<CommandItem
								value={hrefFor(result)}
								onSelect={() => selectResult(result)}
								class="items-start justify-start"
							>
								<FileText class="mt-0.5 size-4 shrink-0" />
								<span class="min-w-0 flex-1">
									<span class="block truncate font-medium">{result.sectionTitle}</span>
									<span class="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-muted-foreground">
										{#each snippetSegments(result.content, query) as seg}{#if seg.hit}<mark
													class="rounded-[3px] bg-brand/20 px-0.5 text-foreground"
													>{seg.text}</mark
												>{:else}{seg.text}{/if}{/each}
									</span>
								</span>
							</CommandItem>
						{/each}
					</CommandGroup>
				{/each}
			{/if}
		</CommandList>
		<CommandFooter>
			<CommandHint keys={["↑", "↓"]}>Move</CommandHint>
			<CommandHint keys={["↵"]}>Open</CommandHint>
			<span class="ml-auto">Powered by <span class="font-medium text-foreground">@docvia/search</span></span>
		</CommandFooter>
	</Command>
</CommandDialog>
