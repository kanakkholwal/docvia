import type { Component } from "svelte";
import { getContext, setContext } from "svelte";
import Icon from "./Icon.svelte";

const KEY = Symbol("atlas-icons");
type Icons = () => Record<string, string>;

/** Layout provides the build-time icon markup once, as a getter so it stays reactive. */
export const setIcons = (icons: Icons) => setContext(KEY, icons);
export const getIcons = (): Icons => getContext<Icons>(KEY) ?? (() => ({}));

type IconProps = { size?: number; class?: string; "aria-hidden"?: boolean };

/**
 * An icon ref as a component, for baby-ui parts that take `icon: Component` (DocsNav). Svelte
 * components are plain `(anchor, props)` functions, so this pins `icon` and forwards the rest.
 */
export function iconComponent(
	icon: string | undefined,
): Component<IconProps> | undefined {
	if (!icon) return undefined;
	const Pinned = Icon as unknown as (
		anchor: unknown,
		props: Record<string, unknown>,
	) => unknown;
	return ((anchor: unknown, props: IconProps) =>
		Pinned(anchor, {
			get size() {
				return props.size;
			},
			get class() {
				return props.class;
			},
			icon,
		})) as unknown as Component<IconProps>;
}
