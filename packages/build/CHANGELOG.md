# @docvia/runtime

## 3.1.0

### Minor Changes

- 192554c: Add a `site` field to `docvia.config` for branding, navigation and template data, typed with `defineSite()` from `@docvia/core/site` (also exported by `@docvia/build/vite` and `@docvia/build/next`).
  
  - The build validates it and fails with the path of every problem, e.g. `site.navigation.tabs[0].groups[1].pages[2]: "/intro.md" must be a page slug like "guide/install"`. Unknown fields and duplicate pages are warnings.
  - Layouts read it at runtime from `virtual:docvia/site` (Vite) or `docvia/site` (Next.js, generated as `.docvia/site.ts`), typed in the generated `env.d.ts`. Plain data only, so it reaches Workers and the browser as JSON.
  - `navigation` (tabs, groups, pages) orders the docs: `loader({ navigation: site.navigation })` builds the page tree from it, with tabs as root folders, and `meta.json` applies only when it is absent. `buildNavigation()`, `findTab()` and `firstUrl()` are exported from `@docvia/core/source`; `getNavigation()` reports listed pages that do not exist and pages left out.
  - `lucide:<name>` and `si:<brand>` icons in the config are resolved to inline SVG at build time from the app's `lucide-static` and `simple-icons`, exported as `icons` next to `site`, so no icon library ships to the browser or Worker.
  - The React and Svelte renderers now apply a registry's `defaultProps` at runtime, under the component's own attributes, as compile time already did.

### Patch Changes

- ba15d5b: `docvia init` sets up a template as a sequence of steps (layout, components, config, Tailwind, dependencies) that each report their progress, and asks which layout to use when run interactively without `--template`.
  
  - A template's `meta.json` lists its baby-ui `components`. `init` copies those components and every file they import, and installs exactly the packages those files use, so unused components never land in the app.
  - The final summary folds component files into one line.
  - `@docvia/build`: closing a Vite dev server now waits for a pending `.docvia/` type write, so deleting the app right after close no longer fails with `ENOTEMPTY`.
- Updated dependencies [192554c]
  - @docvia/core@3.1.0

## 3.0.0

### Major Changes

- 11dfc48: docvia is now seven packages instead of eighteen.
  
  - `@docvia/core` holds everything that runs where docs are served, with no Node APIs, so it runs on Cloudflare Workers and in browsers. It absorbs `@docvia/ir`, `@docvia/schema`, the plugin API from `@docvia/plugins`, `@docvia/renderer-core`, `@docvia/source`, `@docvia/ssr`, `@docvia/renderer-react` and `@docvia/renderer-svelte` as subpaths. React and Svelte are optional peers.
  - `@docvia/build` holds the Node build tooling: `@docvia/runtime`, `@docvia/compiler`, config loading from `@docvia/plugins`, `@docvia/plugin-vite` (now `@docvia/build/vite`) and `@docvia/plugin-next` (now `@docvia/build/next`). `@docvia/core` is its peer dependency.
  - `markdownToIR`, the pipeline every mode shares, is now exported from `@docvia/core/markdown`.
  - `docvia init` installs `@docvia/core` and `@docvia/search`, plus `@docvia/build` and `@docvia/plugin-shiki` as dev dependencies.
  
  Imports move like this:
  
  | Before | After |
  |---|---|
  | `@docvia/ir`, `@docvia/plugins` (`defineConfig`, `PluginRunner`) | `@docvia/core` |
  | `@docvia/core` (`parseMarkdown`) | `@docvia/core/markdown` |
  | `@docvia/schema` | `@docvia/core/schema` |
  | `@docvia/renderer-core` | `@docvia/core/render` |
  | `@docvia/source`, `@docvia/source/macro` | `@docvia/core/source`, `@docvia/core/source/macro` |
  | `@docvia/ssr` | `@docvia/core/ssr` |
  | `@docvia/renderer-react`, `@docvia/renderer-svelte` | `@docvia/core/react`, `@docvia/core/svelte` |
  | `@docvia/renderer-svelte/node` | `@docvia/core/svelte/node` |
  | `@docvia/runtime`, `@docvia/compiler`, `@docvia/plugins` (`loadConfig`, `resolveProject`) | `@docvia/build` |
  | `@docvia/plugin-vite` | `@docvia/build/vite` |
  | `@docvia/plugin-next` | `@docvia/build/next` |

### Patch Changes

- 11dfc48: `docvia init` works with npm, pnpm, yarn and bun alike, checked by creating and building Next.js, SvelteKit and TanStack Start apps with each.
  
  - `init` exits with code 1 when installing fails, instead of reporting success.
  - With `DOCVIA_TARBALLS`, yarn pins tarballs through `resolutions`, and npm no longer hits `EOVERRIDE` for directly installed packages.
  - `@docvia/search` no longer installs `@docvia/build`: it is an optional peer, needed only by `@docvia/search/node`.
  - On SvelteKit 3, which dropped the `$lib` alias, `init` writes relative imports unless the app declares `#lib/*` in package.json `imports`.
  - The "No renderer found" error names `createReactRenderer()` and `createSvelteRenderer()` instead of the retired renderer packages.
- Updated dependencies [11dfc48]
- Updated dependencies [f5ec52e]
- Updated dependencies [11dfc48]
  - @docvia/core@3.0.0

## 2.0.0

### Major Changes

- c2f9544: fumadocs-style macro API and a lazy, cache-free pipeline.
  
  - `defineDocs()` and `defineRegistry()` from `@docvia/source/macro`, plus `loader()` from `@docvia/source` with fumadocs method names (`getPage`, `getPages`, `getPageTree`, `generateParams`, `getPageByHref`, `serializePageTree`). The same `lib/source.ts` works in Vite (SvelteKit, React, TanStack Start) and Next.js (webpack and Turbopack).
  - `page.data.load()` returns `{ content, toc, headings, manifest, structuredData }`; bodies compile on first request and stay lazy in SSR bundles (small Workers cold start).
  - `meta.json` page tree: `title`, `pages` (`...`, `---Separator---`, `!exclude`, `[Text](url)`), `defaultOpen`, `root`.
  - Breaking: no disk cache. `.docvia/cache.json`, `incremental` and the CLI `--no-cache` flag are gone; `.docvia/` is only written for legacy config collections.
  - Pages emit compile-time `structuredData`; `createFromSource` indexes it and accepts `loader()` sources.
  - Static subtrees render to HTML strings (`staticHtml` renderer option), roughly halving Svelte page payloads.
  - Shiki uses the WASM engine and loads languages on demand (`engine: "javascript"` opts out).
- c3350bb: Production hardening from the baby-ui field report. Breaking:
  
  - `docvia()` is the only Vite plugin; `docviaSourcePlugin` and `docviaMarkdownPlugin` are removed. `docvia()` with no arguments loads `docvia.config.*`.
  - `registry` moved from `virtual:docvia/source` to `virtual:docvia/registry` (`docvia/registry` on Next.js), which always exists.
  - Generated files live in `.docvia/`: `docvia-env.d.ts` is now `.docvia/env.d.ts` and `dynamic.ts` is gone. Add `".docvia/*.d.ts"` to tsconfig `include`. Apps must depend on `@docvia/source` directly.
  - `outDir` and component paths resolve from the project root, not `process.cwd()`. Missing component files fail the build.
  - Packages ship ESM `.js` with an `exports` map (incl. `./package.json`). `@docvia/renderer-svelte` takes `svelte` as a peer.
  - Renderers lose `docviaVitePlugin`, `createInMemoryStore` and `invalidateModules`.
  - `@docvia/schema` drops Zod; `DocPageSchema` is a Standard Schema.
  
  New: `docvia sync`, per-collection `frontmatter`, `optional` collections, `hashExclude`, component globs, fence `title`/`tab`, code groups, npm tabs, renderer `transform` hook, search `records` and result `url`, `defineConfig` from `@docvia/plugin-vite` and `@docvia/plugin-next`.
  
  Fixed: HMR for collections outside the Vite root, renames and deletes in every Vite environment, Windows path casing, and dev pages missing plugin output (e.g. highlighting). Packages are MIT with a LICENSE file each.

### Patch Changes

- d805bf3: Faster page edits in Next.js dev on large docs.
  
  - `PagePipeline.meta()` caches frontmatter by content hash and schema, so a rescan parses only files that changed.
  - The Next.js `defineDocs()` loader keeps one pipeline per version of `docvia.config.ts` and evaluates `lib/source.ts` once per distinct source, instead of rebuilding both on every page edit. A config edit still applies without restarting `next dev`.
- Updated dependencies [c2f9544]
- Updated dependencies [c3350bb]
- Updated dependencies [c2f9544]
  - @docvia/ir@2.0.0
  - @docvia/core@2.0.0
  - @docvia/plugins@2.0.0
  - @docvia/schema@2.0.0

## 0.5.0

### Minor Changes

- ca6b6c6: Custom frontmatter now reaches the runtime, and the generated types no longer lie about it

  `toPageMeta` hard-coded eight built-in keys and dropped everything else, so fields
  validated by a configured `frontmatter` schema were thrown away before they ever
  reached a page module. `getPage().data` had no custom fields while the generated
  types insisted it did — which made the `frontmatter` option effectively
  non-functional, and made TypeScript confirm a shape the runtime never produced.

  - `toPageMeta` now spreads `ir.frontmatter` before applying derived fields, so
    every validated key survives to `meta`. Derived fields (`slug`, `contentHash`,
    `headings`) still win over same-named frontmatter keys.
  - `PageMeta` gains an index signature and an explicit `draft`. The built-in
    `draft` flag was validated on every file and then consumed by nothing; it is
    now readable, so pages can be filtered on it.
  - Generated frontmatter types are wrapped in a new `Jsonify<T>` projection.
    Page `meta` is emitted through `JSON.stringify`, so a schema that coerces to
    `Date` hands the reader back an ISO **string**. The emitted type now says
    `string` too, and calling `.getTime()` on it fails at compile time rather than
    at runtime.

  `@docvia/schema` exports `JSONIFY_TYPE_NAME` / `JSONIFY_TYPE_DECL`, and
  `composeFrontmatterType` now wraps its result in that projection.

  If your schema coerces to a non-JSON type (`Date` being the common one), the
  generated type for that field changes from `Date` to `string`. That is what the
  value has always been at runtime; the type was previously wrong.

### Patch Changes

- Updated dependencies [ca6b6c6]
  - @docvia/ir@0.4.0
  - @docvia/schema@0.4.0
  - @docvia/plugins@0.3.1

## 0.4.0

### Minor Changes

- 7e90aeb: Standard Schema frontmatter validation, precise type inference, and unified internals

  Frontmatter validation is now **validation-library agnostic** via the
  [Standard Schema](https://standardschema.dev) spec. Pass any compliant schema —
  Zod, Valibot, ArkType, … — as `frontmatter` in your config, not just Zod:

  ```ts
  import * as v from "valibot";
  export default defineConfig({
    frontmatter: v.object({ author: v.optional(v.string()) }),
  });
  ```

  - **Precise generated types for any library.** The generated `Frontmatter` type
    is inferred from the schema's compile-time `~standard.types` output, so it
    stays exact whatever library you use — with no runtime introspection. The base
    fields, the inference formula, and the composition now live in `@docvia/schema`
    (`BASE_FRONTMATTER_TYPE`, `inferSchemaOutput`, `composeFrontmatterType`).
  - **Zero-config type inference.** `defineConfig` is generic and preserves your
    schema's concrete type, and every entry point auto-detects `docvia.config.*`
    across `.ts/.mts/.cts/.js/.mjs/.cjs`. In the Vite plugin, pass `{ configPath }`
    to point elsewhere or `{ configPath: false }` to opt out.
  - **New public APIs.** `@docvia/plugins`: `resolveProject`, `resolveConfigPath`,
    `CONFIG_BASENAMES`. `@docvia/ir`: `toPageMeta`, `InferFrontmatter`,
    `FrontmatterSchema`, and `configPath` on `CompilerOptions`.

  Internals were consolidated behind these features with no behavior change
  (generated `.docvia` output is byte-identical): build, dev, and every bundler
  loader now share one markdown→IR pipeline (`markdownToIR`); config discovery +
  load + project-root derivation flow through one resolver (`resolveProject`); the
  frontmatter→`PageMeta` mapping is owned by `toPageMeta`; and the disk
  `source.ts`/`browser.ts` emitters share their collection bindings.

  Note: `@docvia/schema` no longer exports the Zod-specific `zodSchemaToFrontmatterTs`
  type-codegen helper — frontmatter types are now derived from the schema's
  Standard Schema output type instead of Zod introspection.

### Patch Changes

- Updated dependencies [7e90aeb]
  - @docvia/schema@0.3.0
  - @docvia/ir@0.3.0
  - @docvia/plugins@0.3.0

## 0.3.0

### Minor Changes

- 6adfee1: Load markdown in place as modules — drop the per-route IR JSON

  docvia now compiles each markdown file **in place** through a `?docvia` loader
  instead of emitting a per-route IR JSON store. The generated `.docvia/` is just
  thin glue that imports the markdown modules; the host bundler (Vite, webpack,
  Turbopack) compiles, code-splits, and bundles them. Content lives once in the
  `.md`, so builds stay small and scale to thousands of pages, and SSR works on
  the edge with no filesystem access.

  **New**

  - `docvia/source/browser` — a lazy, code-split client entry (each page is
    `() => import("…?docvia")`), alongside the eager `docvia/source` used for SSR.
  - `@docvia/plugin-next` ships a real webpack + Turbopack `?docvia` loader, so
    Next.js compiles markdown in place too — no IR JSON fallback.
  - `@docvia/runtime` exports `compileMarkdownToModule`, the shared,
    bundler-agnostic transform every loader calls.
  - `createDocviaSSR({ provider })` now accepts a `ContentProvider`, a live
    `CompileService` (pass it directly), or a `(collection, slug) => IR` function.
  - `@docvia/runtime`'s `CompileService` gains `getDocuments(collection?)` — the
    full IR for every compiled page (recompiling cache-only entries on demand).

  **Breaking**

  - The Vite plugin now follows the Vite virtual-module convention: import from
    `virtual:docvia/source` (and `virtual:docvia/source/browser`) instead of the
    bare `docvia/source`. Next.js keeps the `docvia/source` alias.
  - `.docvia/ir/**/*.json` chunks are no longer emitted.
  - Removed `@docvia/source/node` (`loadIRChunk`, `loadMarkdown`).
  - Removed `@docvia/ssr`'s `BundledContentProvider` and `createGlobChunkLoader`,
    and the `@docvia/ssr/node` entry (`FsContentProvider`). Pass a `CompileService`
    straight to `createDocviaSSR` instead.
  - `@docvia/search/node` no longer reads `<outDir>/ir/` (those chunks are gone).
    `buildSearchIndex` / `loadIRDocuments` now compile the docs in-process, so the
    `outDir` option is replaced by `configPath` (defaults to `docvia.config.ts`).

## 0.2.0

### Minor Changes

- b3a61dc: Runtime + SSR architecture: docvia now runs in three modes from one shared compile core.

  Previously docvia was a build-time-only compiler — `compile()` was batch, stateless, and disk-based, with three divergent render pipelines. This release extracts a stateful compile core and unifies build, dev, and request-time rendering onto it.

  **New packages**

  - `@docvia/runtime` — a long-lived `CompileService` that owns the resolved config, plugin runner, incremental cache, and module graph. Exposes `compileAll()`, incremental `invalidate()`, `getDocument()`, and module-graph / IR-chunk emitters. Build, dev, and SSR all drive this one service, so their output is identical.
  - `@docvia/ssr` — request-time rendering. `createDocviaSSR()` renders a single document on demand with an in-memory LRU keyed by content hash. `FsContentProvider` (`@docvia/ssr/node`) for Node; `BundledContentProvider` + `createGlobChunkLoader()` for edge runtimes (Cloudflare Workers) — no `node:fs`, no markdown parsing at request time.
  - `@docvia/plugin-shiki` — syntax highlighting is now a pluggable build-time plugin. It highlights code blocks during compilation and bakes the HTML into the IR, so no highlighter ships to the browser or edge bundle. Any highlighter can be wired the same way.

  **Changes**

  - `@docvia/compiler` — `compile()` is now a thin wrapper over `CompileService` (behaviour-identical).
  - `@docvia/plugin-vite` — new `docvia()` plugin runs the `CompileService` in-process: no separate `docvia build` step, a virtual `docvia/source` module in dev, and incremental HMR via `service.invalidate()`. The legacy `docviaSourcePlugin()` / `docviaMarkdownPlugin()` exports remain for back-compat.
  - `@docvia/plugin-next` — `withDocvia` now drives `CompileService` with incremental dev recompilation, and adds `turbopack.resolveAlias` so docs resolve under Turbopack as well as webpack.
  - `@docvia/cli` — `docvia dev` runs on a single long-lived `CompileService` with incremental `invalidate()` instead of a full recompile per change.
  - `@docvia/source` — adds `loadIRChunk()`, which renders a pre-built per-route IR chunk (all plugins already applied) — the consistent server-render path for bundlers without a `?docvia` transform.
  - `@docvia/renderer-core` — the `code-block` renderer prefers build-time pre-highlighted HTML, so no render-time highlighter is needed when a highlighter plugin is used.

  See `MODES.md` for the build / dev / SSR breakdown.

### Patch Changes

- Updated dependencies [b3a61dc]
  - @docvia/core@0.2.0
  - @docvia/ir@0.2.0
  - @docvia/plugins@0.2.0
  - @docvia/schema@0.2.0
