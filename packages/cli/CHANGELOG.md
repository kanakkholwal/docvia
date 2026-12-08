# @docvia/cli

## 3.1.0

### Minor Changes

- 9a36c40: `docvia init --template atlas` scaffolds a full docs layout for SvelteKit, driven by `site` in `docvia.config.ts` and built on baby-ui components: a navbar with section tabs, a ⌘K command-palette search and a theme toggle; a sidebar with icons and collapsible groups; a "Copy page" split button (copy the Markdown, view it, or open it in ChatGPT, Claude or Perplexity) backed by a prerendered `page.md` for every page; callouts for `:::note`, `:::info`, `:::tip`, `:::check`, `:::warning` and `:::danger`; an "On this page" outline that follows the reader; a home page from `site.home`; light and dark themes from `site.theme`; and a drawer on phones.
  
  - Templates are slot sets (`Layout`, `Page`, `Home`, `Callout`) that take their data as props, under `templates/layouts/<id>/`. The scaffolded routes import them from `src/routes/docs/_template/`, so restyling is swapping that folder. Template sources are exported as `@docvia/cli/templates/*`.
  - The baby-ui components a template uses are vendored inside it (`svelte/vendor/`), so the app owns every file. Its stylesheet is its own Tailwind v4 entry, scoped to pages that mount the template, so the app's own styles are untouched. `init` adds `tailwindcss()` to the Vite config when missing and installs `bits-ui`, `tailwind-variants`, `tailwind-merge`, `clsx`, `tailwindcss` and `@tailwindcss/vite`.
- ba15d5b: `docvia init` sets up a template as a sequence of steps (layout, components, config, Tailwind, dependencies) that each report their progress, and asks which layout to use when run interactively without `--template`.
  
  - A template's `meta.json` lists its baby-ui `components`. `init` copies those components and every file they import, and installs exactly the packages those files use, so unused components never land in the app.
  - The final summary folds component files into one line.
  - `@docvia/build`: closing a Vite dev server now waits for a pending `.docvia/` type write, so deleting the app right after close no longer fails with `ENOTEMPTY`.

### Patch Changes

- 3e0d380: `docvia init` on TanStack Start uses `createServerFn().validator()`, the method TanStack Start 1.170 ships; the generated docs route called `.inputValidator()`, which 1.170 removed, so every docs page answered 500.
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
- 11dfc48: React and Svelte share one renderer API: `Renderer` with `nodes`, `registry` and `components`.
  
  - `DocviaContent` from `@docvia/core/react` is now `Renderer`, the name Svelte already used. `DocviaContentProps` is `RendererProps` and `DocviaComponents` is `RendererComponents`.
  - The Svelte `Renderer` takes `components` too: tag overrides (`{ a: Link }`) and a `codeBlock` slot, with the same props as React.
  - `codeBlock` overrides now reach code blocks at any depth, such as inside lists; before, React only saw top-level ones and Svelte none.
  - The Svelte renderer keeps `a` and `img` as nodes, like React, so tag overrides work the same in both.
  - `staticHtml.keepTags` adds to the renderer's own kept tags instead of replacing them.
  - A missing directive component renders the same `docvia-render-error` placeholder in both.
  - `docvia init` templates use `Renderer`.
- Updated dependencies [11dfc48]
- Updated dependencies [f5ec52e]
- Updated dependencies [11dfc48]
- Updated dependencies [11dfc48]
  - @docvia/core@3.0.0
  - @docvia/build@3.0.0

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
- c2f9544: `docvia init` adds docs to an existing app, and `docvia.config.ts` is optional.
  
  - `docvia init [dir]` detects Next.js, SvelteKit or TanStack Start, the package manager (lockfile, `packageManager`, user agent) and the app's import aliases. It writes `content/docs`, `lib/source.ts`, docs routes with sidebar and table of contents, a `/api/search` route and starter CSS, adds `docvia()` or `withDocvia()` to the bundler config, excludes `content/` from Tailwind v4 scanning, and installs the packages. New flags: `--yes`, `--no-install`, `--framework`. Breaking: `--renderer` and `--dir` are gone (pass the directory as an argument).
  - Without a config file, the renderer is picked from the app's dependencies (Svelte or React) and Shiki is enabled when `@docvia/plugin-shiki` is installed. A config file that omits `renderer` gets the same detection.
  - `docvia()` (Vite) and `withDocvia()` (Next.js) no longer require `docvia.config.ts`.
  - `DOCVIA_TARBALLS=<dir>` makes `docvia init` install packed tarballs, for trying unreleased builds.
  - `@docvia/plugin-mermaid`: fix a type error under `noUncheckedIndexedAccess`.

### Patch Changes

- 1097517: The terminal UI now matches docvia.dev: violet accent instead of cyan (truecolor when the terminal supports it, magenta otherwise), a quarter-circle spinner, and `init` streams its file list line by line on interactive terminals.
- d805bf3: The sidebar `docvia init` writes keeps folders closed unless they hold the current page, and a closed folder renders nothing.
  
  The old sidebar rendered every link on every page: at 1500 pages that was 432 KB of HTML per page and about 450 ms of render time per request in Next.js dev, against 55 ms for docvia itself. Next.js gets a small client wrapper (`components/docs-sidebar.tsx`) for the current path; SvelteKit gets `DocsTree.svelte` and `DocsFolder.svelte` beside the docs layout.
- ee4878c: Code blocks get a copy button.
  
  - Every code block now carries `data-docvia-code` and ends with a `<button class="docvia-copy" data-docvia-copy>` (exported as `COPY_BUTTON_HTML`). Style or hide it with CSS.
  - `installCopyButtons()` from `@docvia/renderer-core/client` wires every button with one delegated listener: it copies the block's code and sets `data-copied` for 1.6 s. Svelte's `<Renderer>` and React's `hydrate()` call it for you; `@docvia/renderer-react/client` re-exports it.
  - React's `codeBlock` override still receives the highlighted HTML without the built-in button, so custom blocks keep their own controls.
  - The CLI's React template calls `installCopyButtons()` and its `docs.css` styles the button.
- d805bf3: `docvia init` for TanStack Start loads the page tree and page bodies through server functions.
  
  Route loaders run in the browser too, so importing `lib/source.ts` in them shipped every page's frontmatter and a lazy chunk per page body to the client. Measured on a fresh app: page JS stays at 111 KB from 300 to 1500 pages (was 119 to 148 KB), and the browser build drops from 2.2 MB to 113 KB at 1500 pages.
- Updated dependencies [d805bf3]
- Updated dependencies [c2f9544]
- Updated dependencies [d805bf3]
- Updated dependencies [c3350bb]
- Updated dependencies [c2f9544]
  - @docvia/source@2.0.0
  - @docvia/compiler@2.0.0
  - @docvia/ir@2.0.0
  - @docvia/runtime@2.0.0
  - @docvia/plugins@2.0.0

## 1.0.0

### Major Changes

- ca6b6c6: **Breaking:** `@docvia/source` is now a peer dependency

  The generated module graph (`.docvia/source.ts` and the virtual source module)
  imports `@docvia/source/internal`, so the package has to be resolvable from the
  **consuming app** — not from the plugin. It was a plain dependency of
  `@docvia/plugin-vite`, and `@docvia/plugin-next` / `@docvia/cli` did not declare
  it at all. Under pnpm's strict linking the generated import is unresolvable, so
  the app's build breaks outright rather than merely failing to type-check.

  It is now a `peerDependency` of all three, which makes the requirement explicit
  and installs it where the generated code actually needs it.

  **Migration.** If your package manager does not install peers automatically, add
  `@docvia/source` to your app's dependencies:

  ```bash
  pnpm add @docvia/source
  ```

  Projects that already worked around this by depending on `@docvia/source`
  directly need no change.

### Patch Changes

- Updated dependencies [ca6b6c6]
- Updated dependencies [ca6b6c6]
  - @docvia/ir@0.4.0
  - @docvia/runtime@0.5.0
  - @docvia/source@0.4.0
  - @docvia/compiler@0.2.3
  - @docvia/plugins@0.3.1

## 0.3.0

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
  - @docvia/compiler@0.2.2

## 0.2.3

### Patch Changes

- Updated dependencies [6adfee1]
  - @docvia/runtime@0.3.0
  - @docvia/compiler@0.2.1

## 0.2.2

### Patch Changes

- Better DX-UX for cli init

## 0.2.1

### Patch Changes

- 55a3826: Renderers no longer bundle a syntax highlighter — highlighting is fully a build-time plugin.

  Syntax highlighting moved to `@docvia/plugin-shiki` (a docvia plugin that bakes highlighted HTML into the IR). The renderer adapters carried their own Shiki highlighter, which duplicated that responsibility and pulled `shiki` into the renderer dependency tree. That highlighter is now removed.

  - `@docvia/renderer-react` / `@docvia/renderer-svelte` — the `createShikiHighlighter` export is removed, and `createReactRenderer()` / `createSvelteRenderer()` no longer accept a `highlighter` option. The `shiki` dependency is dropped from both packages.
  - `@docvia/renderer-core` — `RenderContext.highlighter` is now optional. The `code-block` renderer emits a node's pre-highlighted `props.html` when present (set by a build-time plugin); when there is neither pre-highlighted HTML nor a render-time `highlighter`, it emits a plain `<pre><code>` block instead of throwing.
  - `@docvia/cli` — `docvia init` scaffolds a `docvia.config.ts` that registers the `shiki()` plugin in `plugins` instead of passing a `highlighter` to the renderer.

  Migration: drop `createShikiHighlighter` / the renderer `highlighter` option, and add `shiki()` from `@docvia/plugin-shiki` to your config's `plugins` array.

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
  - @docvia/compiler@0.2.0
  - @docvia/ir@0.2.0
  - @docvia/plugins@0.2.0
  - @docvia/runtime@0.2.0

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
  - @docvia/compiler@0.1.0
  - @docvia/ir@0.1.0
  - @docvia/plugins@0.1.0
