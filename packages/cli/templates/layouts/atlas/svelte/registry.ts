import type { ComponentRegistry } from "@docvia/core/render";
import Callout from "./Callout.svelte";

const CALLOUTS = new Set(["note", "info", "tip", "check", "warning", "danger"]);

/** Components Markdown can use: the callout directives. Add your own by name here. */
export const registry: ComponentRegistry = {
	resolve: (name) =>
		CALLOUTS.has(name)
			? { component: Callout, defaultProps: { kind: name } }
			: null,
};
