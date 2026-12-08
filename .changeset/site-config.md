---
"@docvia/core": minor
"@docvia/build": minor
---

Add a `site` field to `docvia.config` for branding, navigation and template data, typed with `defineSite()` from `@docvia/core/site` (also exported by `@docvia/build/vite` and `@docvia/build/next`).

- The build validates it and fails with the path of every problem, e.g. `site.navigation.tabs[0].groups[1].pages[2]: "/intro.md" must be a page slug like "guide/install"`. Unknown fields and duplicate pages are warnings.
- Layouts read it at runtime from `virtual:docvia/site` (Vite) or `docvia/site` (Next.js, generated as `.docvia/site.ts`), typed in the generated `env.d.ts`. Plain data only, so it reaches Workers and the browser as JSON.
- `navigation` (tabs, groups, pages) orders the docs: `loader({ navigation: site.navigation })` builds the page tree from it, with tabs as root folders, and `meta.json` applies only when it is absent. `buildNavigation()`, `findTab()` and `firstUrl()` are exported from `@docvia/core/source`; `getNavigation()` reports listed pages that do not exist and pages left out.
- `lucide:<name>` and `si:<brand>` icons in the config are resolved to inline SVG at build time from the app's `lucide-static` and `simple-icons`, exported as `icons` next to `site`, so no icon library ships to the browser or Worker.
- The React and Svelte renderers now apply a registry's `defaultProps` at runtime, under the component's own attributes, as compile time already did.
