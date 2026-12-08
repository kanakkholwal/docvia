# @docvia/search

## 3.1.0

### Patch Changes

- Updated dependencies [192554c]
- Updated dependencies [ba15d5b]
  - @docvia/core@3.1.0
  - @docvia/build@3.1.0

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
- Updated dependencies [11dfc48]
  - @docvia/core@3.0.0
  - @docvia/build@3.0.0

## 2.0.0

### Major Changes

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

### Minor Changes

- c2f9544: fumadocs-style macro API and a lazy, cache-free pipeline.
  
  - `defineDocs()` and `defineRegistry()` from `@docvia/source/macro`, plus `loader()` from `@docvia/source` with fumadocs method names (`getPage`, `getPages`, `getPageTree`, `generateParams`, `getPageByHref`, `serializePageTree`). The same `lib/source.ts` works in Vite (SvelteKit, React, TanStack Start) and Next.js (webpack and Turbopack).
  - `page.data.load()` returns `{ content, toc, headings, manifest, structuredData }`; bodies compile on first request and stay lazy in SSR bundles (small Workers cold start).
  - `meta.json` page tree: `title`, `pages` (`...`, `---Separator---`, `!exclude`, `[Text](url)`), `defaultOpen`, `root`.
  - Breaking: no disk cache. `.docvia/cache.json`, `incremental` and the CLI `--no-cache` flag are gone; `.docvia/` is only written for legacy config collections.
  - Pages emit compile-time `structuredData`; `createFromSource` indexes it and accepts `loader()` sources.
  - Static subtrees render to HTML strings (`staticHtml` renderer option), roughly halving Svelte page payloads.
  - Shiki uses the WASM engine and loads languages on demand (`engine: "javascript"` opts out).

### Patch Changes

- Updated dependencies [ee4878c]
- Updated dependencies [c2f9544]
- Updated dependencies [d805bf3]
- Updated dependencies [c3350bb]
- Updated dependencies [c2f9544]
  - @docvia/renderer-core@2.0.0
  - @docvia/ir@2.0.0
  - @docvia/runtime@2.0.0
  - @docvia/plugins@2.0.0

## 0.4.1

### Patch Changes

- Updated dependencies [ca6b6c6]
  - @docvia/ir@0.4.0
  - @docvia/runtime@0.5.0
  - @docvia/plugins@0.3.1
  - @docvia/renderer-core@0.2.3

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
  - @docvia/ir@0.3.0
  - @docvia/plugins@0.3.0
  - @docvia/runtime@0.4.0
  - @docvia/renderer-core@0.2.2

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
  - `@docvia/search` adds **headless server search** (Fumadocs-style): build the
    Orama index in memory from the docvia source and answer queries through a
    search endpoint — SSR/edge compatible, with no static index shipped to the
    browser. New APIs: `createFromSource`, `createSearchHandler`,
    `createFetchClient`, and `extractSectionsFromContent`. The static
    `createSearch` client remains for static-export sites.
  - `@docvia/search/node`'s `buildSearchIndex` / `loadIRDocuments` no longer read
    `<outDir>/ir/` (those chunks are gone) — they compile the docs in-process, so
    the `outDir` option is replaced by `configPath` (defaults to
    `docvia.config.ts`). Only needed for the static-index path now.

### Patch Changes

- Updated dependencies [6adfee1]
  - @docvia/runtime@0.3.0

## 0.2.1

### Patch Changes

- 73fd1b9: Better search API exposed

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
  - @docvia/ir@0.2.0

## 0.1.0

### Minor Changes

- 371b0f6: # v0.1 — Public preview

  First public preview of docvia. APIs are stabilizing; expect breaking changes
  before v1.0.

  ### Added

  - **Incremental builds.** The compiler now persists `.docvia.cache.json` and
    skips files whose content hash and pipeline cache key are unchanged.
    `CompileResult.stats.cached` now reflects real numbers.
  - **`compile()` accepts `projectRoot` and `incremental`.** `projectRoot`
    controls where `docvia-env.d.ts` is emitted (no longer assumes
    `process.cwd()`). `incremental: false` forces a full rebuild.
  - **`docvia init --renderer react|svelte|none`.** The scaffold now produces a
    config that builds without further edits and autodetects the renderer from
    `package.json` when omitted. `--force` overwrites an existing config.
  - **`docvia dev` hardening.** Build lock prevents concurrent rebuilds racing
    on `dynamic.ts` writes; the config file is watched alongside the source
    directory; `SIGINT`/`SIGTERM` close the watcher cleanly. Rebuild logs now
    show the changed-file count.
  - **`docvia build --no-cache`.** Disables the incremental cache for one run.
  - **Plugin error context.** Errors thrown from plugin hooks are wrapped in a
    `docviaError` carrying the plugin's name, version, and hook name.
  - **Stable config hashing.** Config hash is computed from a sorted-key JSON
    serialization, so cosmetic key reordering no longer invalidates the cache.
  - **`loadConfig` validation.** Throws a clear `CONFIG_ERROR` when the config
    file does not export an object.
  - **Parallelized file discovery.** `readFileTree` now reads directories and
    files in parallel batches.
  - **`defineConfig` passes through `collections`.** Previously the
    user-supplied `collections` array was silently dropped.

  ### Changed

  - **`@docvia/cli` no longer depends on `@docvia/renderer-svelte`.** Renderers
    are installed by the consumer (`@docvia/renderer-react` or
    `@docvia/renderer-svelte`).
  - **CLI entry detection** uses a real-path comparison of `process.argv[1]`
    against `import.meta.url`, instead of substring matching.
  - **`docvia preview`** now prints a one-time notice clarifying that it serves
    the raw `.docvia/` output and is not a standalone runtime.

  ### Fixed

  - `defineConfig` previously dropped the `collections` field.
  - `docvia-env.d.ts` was written to `process.cwd()` regardless of where the
    config lived; it now resolves relative to the config's directory.
  - The destructive `postinstall: pnpm run reset` script has been removed from
    the workspace root.

  ### Known limitations

  - Only `syntax.highlighter: "shiki"` is implemented; `"prism"` is reserved.
  - `dependencyHashes` is still empty in `computeContentHash` — cross-file
    dependency tracking is planned for v0.2.
  - Frontmatter extension schemas use `passthrough()`; unknown keys are not
    rejected.

### Patch Changes

- Updated dependencies [371b0f6]
  - @docvia/ir@0.1.0
