import { createContext } from "svelte";
import { codeBlock } from "./variants";

// Parts style themselves from the root's variant and size; outside a root they take the defaults.
export const [getCodeBlockContext, setCodeBlock] = createContext<{
	readonly styles: ReturnType<typeof codeBlock>;
}>();

const fallback = { styles: codeBlock() };

/** Read at init; use `.styles` in a `$derived` so a size change reaches the part. */
export function codeBlockContext(): {
	readonly styles: ReturnType<typeof codeBlock>;
} {
	return getCodeBlockContext() ?? fallback;
}
