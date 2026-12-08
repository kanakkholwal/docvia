<script lang="ts">
	import type { Snippet } from 'svelte';
	import { ALERT_ICON, Alert, AlertDescription, AlertTitle, type AlertVariant } from './vendor/ui/alert/index.js';

	// Rendered for `:::note`, `:::info`, `:::tip`, `:::check`, `:::warning` and `:::danger`.
	// `kind` comes from the registry; `title` and other directive attributes arrive as props.
	let { kind = 'info', title, children }: { kind?: string; title?: string; children?: Snippet } = $props();

	const VARIANT: Record<string, AlertVariant> = {
		note: 'info',
		info: 'info',
		tip: 'success',
		check: 'success',
		warning: 'warning',
		danger: 'destructive',
	};
	const LABEL: Record<string, string> = {
		note: 'Note',
		info: 'Info',
		tip: 'Tip',
		check: 'Check',
		warning: 'Warning',
		danger: 'Danger',
	};
	// Inline, since Alert's `[&>svg]:text-current` outranks a colour class on the icon.
	const TONE: Record<AlertVariant, string> = {
		info: 'var(--muted-foreground)',
		success: 'var(--success-strong)',
		warning: 'var(--warning-strong)',
		destructive: 'var(--destructive-strong)',
	};
	const variant = $derived(VARIANT[kind] ?? 'info');
</script>

<Alert {variant}>
	<svg viewBox="0 0 16 16" fill="none" aria-hidden="true" style:color={TONE[variant]}>
		<circle cx="8" cy="8" r="6.4" stroke="currentColor" stroke-width="1.3" opacity="0.45" />
		<path d={ALERT_ICON[variant]} stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
	</svg>
	<AlertTitle>{title ?? LABEL[kind] ?? kind}</AlertTitle>
	<AlertDescription class="text-[15px] text-foreground/80">{@render children?.()}</AlertDescription>
</Alert>
