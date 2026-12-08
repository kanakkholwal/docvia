<script lang="ts">
import { afterNavigate } from "$app/navigation";
import { page } from "$app/state";
import Sidebar from "#lib/components/docs/sidebar.svelte";
import Toc from "#lib/components/docs/toc.svelte";
import SiteFooter from "#lib/components/site-footer.svelte";
import SiteNavbar from "#lib/components/site/site-navbar.svelte";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "#lib/components/ui/sheet/index.ts";
import { PanelLeft } from "@lucide/svelte";
import type { LayoutProps } from "./$types";

let { children, data }: LayoutProps = $props();

// The navbar's own mobile sheet holds site links; the docs tree gets its own sheet below it.
let navOpen = $state(false);
afterNavigate(() => (navOpen = false));

// The current page's headings (from the [...slug] server load) feed the TOC.
const headings = $derived(
	(page.data.page as { headings?: { depth: number; text: string; id: string }[] } | undefined)
		?.headings ?? [],
);
</script>

<SiteNavbar />

<div class="mx-auto max-w-page px-5 pt-2 sm:px-10 lg:hidden">
	<button
		type="button"
		onclick={() => (navOpen = true)}
		class="inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm text-muted transition-colors duration-(--duration-fast) hover:bg-ink/[0.06] hover:text-ink"
	>
		<PanelLeft class="size-4" />
		Docs menu
	</button>
</div>
<Sheet bind:open={navOpen}>
	<SheetContent side="left" class="overflow-y-auto">
		<SheetHeader><SheetTitle>Docs</SheetTitle></SheetHeader>
		<div class="px-4 pb-6"><Sidebar tree={data.tree} mobile /></div>
	</SheetContent>
</Sheet>

<div class="mx-auto flex max-w-page px-5 sm:px-10 lg:px-16">
	<aside class="hidden w-60 shrink-0 border-r border-dashed border-hairline-strong lg:block">
		<Sidebar tree={data.tree} />
	</aside>

	<main id="main" tabindex="-1" class="min-w-0 outline-none flex-1 px-0 py-10 md:px-10">
		<div class="mx-auto max-w-3xl">
			{@render children()}
		</div>
	</main>

	<aside class="hidden w-56 shrink-0 border-l border-dashed border-hairline-strong xl:block">
		<div class="sticky top-16 py-10 pl-6">
			<Toc {headings} />
		</div>
	</aside>
</div>

<SiteFooter />
