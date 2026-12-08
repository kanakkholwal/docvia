---
"@docvia/cli": minor
"@docvia/build": patch
---

`docvia init` sets up a template as a sequence of steps (layout, components, config, Tailwind, dependencies) that each report their progress, and asks which layout to use when run interactively without `--template`.

- A template's `meta.json` lists its baby-ui `components`. `init` copies those components and every file they import, and installs exactly the packages those files use, so unused components never land in the app.
- The final summary folds component files into one line.
- `@docvia/build`: closing a Vite dev server now waits for a pending `.docvia/` type write, so deleting the app right after close no longer fails with `ENOTEMPTY`.
