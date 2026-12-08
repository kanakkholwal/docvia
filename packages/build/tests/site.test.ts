import { mkdtemp, readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { defineConfig } from "@docvia/core";
import { afterAll, describe, expect, it } from "vitest";
import { emitSiteModule } from "../src/emit";
import { checkSite, generateSiteModule, resolveSiteIcons } from "../src/site";

const site = { name: "Acme", template: "atlas" };
let dir: string | undefined;
afterAll(() => (dir ? rm(dir, { recursive: true, force: true }) : undefined));

describe("site module", () => {
	it("generates plain JS for Vite and typed TS for the disk copy", () => {
		const js = generateSiteModule(site, false);
		expect(js).toContain('export const site = {\n\t"name": "Acme",');
		expect(js).not.toContain("import type");
		const ts = generateSiteModule(site, true);
		expect(ts).toContain('import type { SiteConfig } from "@docvia/core/site";');
		expect(ts).toContain("export const site: SiteConfig | undefined = {");
		expect(generateSiteModule(undefined, false)).toContain("export const site = undefined;");
	});

	it("returns warnings and throws on errors", () => {
		expect(checkSite(defineConfig({}))).toEqual([]);
		expect(checkSite(defineConfig({ site: { ...site, extra: 1 } as never }))).toEqual([
			{ path: "site.extra", message: 'unknown field "extra"', severity: "warning" },
		]);
		expect(() => checkSite(defineConfig({ site: { name: "Acme" } as never }), "/app/docvia.config.ts")).toThrow(
			"x site.template: is required",
		);
	});

	it("resolves lucide and simple-icons refs to inline SVG at build time", () => {
		const { icons, warnings } = resolveSiteIcons(
			{
				...site,
				navbar: { primary: { label: "Go", href: "/go", icon: "lucide:rocket" } },
				home: { sections: [{ type: "links", items: [{ title: "Python", href: "/py", icon: "si:python" }, { title: "Logo", href: "/x", icon: "/logo.svg" }] }] },
				navigation: { pages: [{ page: "a", icon: "lucide:not-a-real-icon" }] },
			},
			import.meta.dirname,
		);
		expect(Object.keys(icons).sort()).toEqual(["lucide:rocket", "si:python"]);
		expect(icons["lucide:rocket"]).toMatch(/^<svg aria-hidden="true" focusable="false" xmlns=/);
		expect(icons["lucide:rocket"]).not.toMatch(/<!--|class=|\swidth=|>\s+</);
		expect(icons["si:python"]).toContain('fill="currentColor"');
		expect(icons["si:python"]).not.toContain("<title>");
		expect(warnings).toEqual(['icon "lucide:not-a-real-icon" not found in lucide-static']);
		expect(generateSiteModule(site, false, icons)).toContain('"lucide:rocket": "<svg');
	});

	it("writes .docvia/site.ts for Next.js", async () => {
		dir = await mkdtemp(join(import.meta.dirname, "tmp-site-"));
		await emitSiteModule(dir, defineConfig({ site }));
		expect(await readFile(join(dir, "site.ts"), "utf8")).toBe(generateSiteModule(site, true, {}));
	});
});
