import { tv, type VariantProps } from "tailwind-variants";

// Code, terminal output, logs and diffs on the card step. Parts read the root's variant and size
// through group-data, so each part stays a plain element.
export const codeBlock = tv({
	slots: {
		root: [
			"group/code-block relative flex w-full min-w-0 flex-col overflow-hidden rounded-xl text-sm",
			"has-[>[data-slot=code-block-content]:focus-visible]:ring-2 has-[>[data-slot=code-block-content]:focus-visible]:ring-ring",
		],
		header: [
			"flex min-w-0 shrink-0 items-center gap-2 px-4 pt-3 text-muted-foreground *:has-[>[data-slot=code-block-title]]:min-w-0",
			"group-data-[variant=destructive]/code-block:text-destructive-strong",
		],
		title: [
			"min-w-0 truncate font-medium font-sans text-foreground text-sm [&_svg]:pointer-events-none [&_svg]:inline-block [&_svg]:align-middle *:[svg]:me-1.5 [&_svg:not([class*='size-'])]:size-4",
			"group-data-[variant=destructive]/code-block:text-destructive-strong",
		],
		// Inside a header the actions sit at its end; as a direct child they float over the code.
		actions: [
			"ms-auto -my-1 -me-1.5 flex shrink-0 items-center gap-1",
			"[[data-slot=code-block]>&]:absolute [[data-slot=code-block]>&]:end-3 [[data-slot=code-block]>&]:top-3 [[data-slot=code-block]>&]:z-10 [[data-slot=code-block]>&]:m-0",
			"[[data-slot=code-block]>&]:opacity-0 [[data-slot=code-block]>&]:transition-opacity [[data-slot=code-block]>&]:duration-(--duration-fast) [[data-slot=code-block]>&]:group-focus-within/code-block:opacity-100 [[data-slot=code-block]>&]:group-hover/code-block:opacity-100 [[data-slot=code-block]>&]:pointer-coarse:opacity-100",
		],
		content: [
			"scroll-area min-h-0 min-w-0 overflow-auto px-4 py-4 text-start font-mono leading-relaxed outline-none",
			"group-has-data-[slot=code-block-header]/code-block:pt-2 group-has-data-[slot=code-block-footer]/code-block:pb-2",
			"data-wrap:whitespace-pre-wrap data-wrap:wrap-break-word",
		],
		code: "grid min-h-lh min-w-max content-start in-data-numbered:grid-cols-[auto_1fr] in-data-wrap:min-w-0",
		// Markup from any highlighter: its `.line` spans stay inline (newlines separate them), numbered
		// by the same counter as CodeBlockLine.
		html: [
			"block min-h-lh min-w-max in-data-wrap:min-w-0 [&_.line]:[counter-increment:line]",
			// Shiki dual themes (`defaultColor: false`) set both colours as variables; others just inherit.
			"[&_span]:text-(--shiki-light) dark:[&_span]:text-(--shiki-dark)",
			"in-data-numbered:[&_.line]:before:mr-3 in-data-numbered:[&_.line]:before:inline-block in-data-numbered:[&_.line]:before:min-w-6 in-data-numbered:[&_.line]:before:select-none in-data-numbered:[&_.line]:before:text-end in-data-numbered:[&_.line]:before:text-muted-foreground/70 in-data-numbered:[&_.line]:before:content-[counter(line)]",
		],
		footer:
			"flex min-w-0 shrink-0 items-center gap-2 px-4 pb-3 text-muted-foreground",
	},
	variants: {
		/** `destructive` tints the block for errors and failed output. */
		variant: {
			default: { root: "bg-card text-foreground" },
			destructive: {
				root: "bg-destructive/5 text-destructive-strong dark:bg-destructive/10",
			},
		},
		/** `sm` tightens padding and type, for tool output inside a Trace or a chat turn. */
		size: {
			default: {},
			sm: {
				root: "rounded-lg text-xs",
				header: "px-3 pt-2",
				title: "text-xs [&_svg:not([class*='size-'])]:size-3.5",
				actions:
					"[[data-slot=code-block]>&]:end-2 [[data-slot=code-block]>&]:top-2",
				content:
					"px-3 py-3 group-has-data-[slot=code-block-header]/code-block:pt-1.5",
				footer: "px-3 pb-2",
			},
		},
	},
	defaultVariants: { variant: "default", size: "default" },
});

export type CodeBlockVariant = NonNullable<
	VariantProps<typeof codeBlock>["variant"]
>;
export type CodeBlockSize = NonNullable<VariantProps<typeof codeBlock>["size"]>;

// Each line bleeds to the block's edge so a highlight spans it; numbers come from a CSS counter.
export const codeBlockLine = tv({
	base: [
		"relative -mx-4 block min-h-lh px-4 group-data-[size=sm]/code-block:-mx-3 group-data-[size=sm]/code-block:px-3",
		"after:absolute after:start-1 after:top-0 after:select-none after:text-muted-foreground",
		"in-data-numbered:col-span-2 in-data-numbered:grid in-data-numbered:grid-cols-subgrid in-data-numbered:gap-x-3 in-data-numbered:[counter-increment:line]",
		"in-data-numbered:before:min-w-6 in-data-numbered:before:select-none in-data-numbered:before:text-end in-data-numbered:before:text-muted-foreground/70 in-data-numbered:before:content-[counter(line)]",
	],
	variants: {
		/** `added` and `removed` mark diff lines with a sign; `highlighted` calls a line out. */
		variant: {
			default: "",
			added: "bg-success/10 after:text-success-strong after:content-['+']",
			removed:
				"bg-destructive/10 after:text-destructive-strong after:content-['−']",
			highlighted: "bg-foreground/[0.05]",
		},
	},
	defaultVariants: { variant: "default" },
});

export type CodeBlockLineVariant = NonNullable<
	VariantProps<typeof codeBlockLine>["variant"]
>;
