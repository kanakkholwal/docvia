---
title: Install
description: Run Lumen with npm, Docker or a single binary.
---

Pick whichever fits how you deploy.

:::code-group

```bash tab="npm"
npm install -g @lumen/cli
```

```bash tab="Docker"
docker run -p 4100:4100 ghcr.io/lumen/lumen:latest
```

```bash tab="Binary"
curl -fsSL https://get.lumen.dev | sh
```

:::

Check the install:

```bash
lumen --version
```
