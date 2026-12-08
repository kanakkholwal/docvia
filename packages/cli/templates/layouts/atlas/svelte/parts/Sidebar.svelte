<script lang="ts">
	import type { PageTree } from '@docvia/core/source';
	import { untrack } from 'svelte';
	import { DocsNav, type DocsNavItem, type DocsNavSection } from '../vendor/ui/docs-nav/index.js';
	import { iconComponent } from './icons';

	let {
		nodes,
		current,
		onNavigate,
	}: {
		nodes: PageTree.Node[];
		current: string;
		onNavigate?: (href: string, event: MouseEvent) => void;
	} = $props();

	// Decision (code): DocsNav nests one level (sections, then links), so each top-level group gets a
	// plain label and its own DocsNav: pages are icon rows, nested groups collapse, deeper levels flatten.
	interface Block {
		label?: string;
		sections: DocsNavSection[];
	}

	const childrenOf = (folder: PageTree.Folder) => (folder.index ? [folder.index, ...folder.children] : folder.children);
	const idOf = (folder: PageTree.Folder) => folder.$id ?? folder.name;

	function links(folder: PageTree.Folder): DocsNavItem[] {
		return childrenOf(folder).flatMap((node) =>
			node.type === 'page' ? [{ href: node.url, label: node.name }] : node.type === 'folder' ? links(node) : [],
		);
	}

	function section(node: PageTree.Node): DocsNavSection | undefined {
		if (node.type === 'page')
			return { id: node.url, label: node.name, href: node.url, icon: iconComponent(node.icon) };
		if (node.type === 'folder')
			return { id: idOf(node), label: node.name, icon: iconComponent(node.icon), items: links(node) };
		return undefined;
	}

	const blocks = $derived.by(() => {
		const out: Block[] = [];
		let loose: Block | undefined;
		for (const node of nodes) {
			if (node.type === 'folder') {
				loose = undefined;
				out.push({ label: node.name, sections: childrenOf(node).flatMap((n) => section(n) ?? []) });
			} else if (node.type === 'separator') {
				loose = { label: node.name, sections: [] };
				out.push(loose);
			} else {
				if (!loose) out.push((loose = { sections: [] }));
				loose.sections.push(section(node) as DocsNavSection);
			}
		}
		return out;
	});

	const holds = (node: PageTree.Node): boolean =>
		node.type === 'page'
			? node.url === current
			: node.type === 'folder' && (node.index?.url === current || node.children.some(holds));

	// Nested groups open from `expanded` in the config, or when they hold the page being read.
	function nested(list: PageTree.Node[]): PageTree.Folder[] {
		return list.flatMap((n) => (n.type === 'folder' ? [n, ...nested(childrenOf(n))] : []));
	}
	const groups = $derived(nodes.flatMap((n) => (n.type === 'folder' ? nested(childrenOf(n)) : [])));
	let open = $state<string[]>([]);
	$effect(() => {
		const wanted = groups.filter((g) => holds(g) || g.defaultOpen).map(idOf);
		const now = untrack(() => open);
		const missing = wanted.filter((id) => !now.includes(id));
		if (missing.length > 0) open = [...now, ...missing];
	});
</script>

<div class="flex flex-col gap-5">
	{#each blocks as block, i (i)}
		<div class="flex flex-col gap-1">
			{#if block.label}
				<p class="px-2 text-xs font-medium text-muted-foreground">{block.label}</p>
			{/if}
			<DocsNav
				variant="sidebar"
				size="sm"
				sections={block.sections}
				{current}
				bind:open
				{onNavigate}
				label={block.label ?? 'Docs'}
			/>
		</div>
	{/each}
</div>
