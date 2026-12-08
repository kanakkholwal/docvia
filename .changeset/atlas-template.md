---
"@docvia/cli": minor
---

`docvia init --template atlas` scaffolds a full docs layout for SvelteKit, driven by `site` in `docvia.config.ts` and built on baby-ui components: a navbar with section tabs, a ⌘K command-palette search and a theme toggle; a sidebar with icons and collapsible groups; a "Copy page" split button (copy the Markdown, view it, or open it in ChatGPT, Claude or Perplexity) backed by a prerendered `page.md` for every page; callouts for `:::note`, `:::info`, `:::tip`, `:::check`, `:::warning` and `:::danger`; an "On this page" outline that follows the reader; a home page from `site.home`; light and dark themes from `site.theme`; and a drawer on phones.

- Templates are slot sets (`Layout`, `Page`, `Home`, `Callout`) that take their data as props, under `templates/layouts/<id>/`. The scaffolded routes import them from `src/routes/docs/_template/`, so restyling is swapping that folder. Template sources are exported as `@docvia/cli/templates/*`.
- The baby-ui components a template uses are vendored inside it (`svelte/vendor/`), so the app owns every file. Its stylesheet is its own Tailwind v4 entry, scoped to pages that mount the template, so the app's own styles are untouched. `init` adds `tailwindcss()` to the Vite config when missing and installs `bits-ui`, `tailwind-variants`, `tailwind-merge`, `clsx`, `tailwindcss` and `@tailwindcss/vite`.
