import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Renderer } from "../../src/react";
import type { ComponentRegistry, RenderOutput } from "../../src/render";

function Callout({
	kind,
	title,
	children,
}: {
	kind?: string;
	title?: string;
	children?: ReactNode;
}) {
	return createElement("aside", { "data-kind": kind }, title, children);
}

const registry: ComponentRegistry = {
	resolve: (name) =>
		name === "warning"
			? { component: Callout, defaultProps: { kind: name, title: "Warning" } }
			: null,
};

describe("Renderer components", () => {
	it("applies registry defaultProps under the node's own attributes", () => {
		const nodes = [
			{ kind: "component", name: "warning", props: {}, id: "a", children: [] },
			{
				kind: "component",
				name: "warning",
				props: { title: "Careful" },
				id: "b",
				children: [],
			},
		] as unknown as RenderOutput;
		const html = renderToStaticMarkup(
			createElement(Renderer, { nodes, registry }),
		);
		expect(html).toContain('<aside data-kind="warning">Warning</aside>');
		expect(html).toContain('<aside data-kind="warning">Careful</aside>');
	});
});
