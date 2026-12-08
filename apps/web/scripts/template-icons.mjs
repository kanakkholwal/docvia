import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolveSiteIcons } from "@docvia/build";
import { previewSite } from "../src/lib/templates/preview-site.ts";

// The template previews' icons as SVG markup, committed like baby-ui.components.css: importing
// plain JSON needs no Vite plugin, so it works in dev, in builds and on the Worker alike.
const { icons, warnings } = resolveSiteIcons(
	previewSite,
	fileURLToPath(new URL("..", import.meta.url)),
);
for (const warning of warnings) console.warn(`template-icons: ${warning}`);
const out = new URL("../src/lib/templates/icons.json", import.meta.url);
await writeFile(out, `${JSON.stringify(icons, null, "\t")}\n`);
console.log(
	`template-icons: ${Object.keys(icons).length} icons -> src/lib/templates/icons.json`,
);
if (warnings.length > 0) process.exitCode = 1;
