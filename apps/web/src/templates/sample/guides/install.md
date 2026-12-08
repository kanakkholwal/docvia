---
title: Install
description: Run Atlas with npm, Docker or a single binary, and check that it works.
---

Atlas ships as an npm package, a container image and a static binary. They run the same server; pick whichever fits how you deploy.

## Requirements

- 1 CPU and 512 MB of memory for up to about 2,000 events per second.
- A writable folder, or an S3-compatible bucket for production.
- Node.js 20 or later, for the npm package only.

## Choose a method

:::code-group

```bash tab="npm"
npm install -g @atlas/cli
```

```bash tab="Docker"
docker run -p 4100:4100 ghcr.io/atlas/atlas:latest
```

```bash tab="Binary"
curl -fsSL https://get.atlas.dev | sh
```

:::

### npm

The package installs a `atlas` command. Use your package manager of choice:

```npm
npm install -g @atlas/cli
```

### Docker

Mount a volume so events survive the container:

```bash title="terminal"
docker run -p 4100:4100 -v atlas-data:/data -e ATLAS_DATA=/data ghcr.io/atlas/atlas:latest
```

### Binary

The script detects your platform and installs to `~/.atlas/bin`.

:::warning{title="Review scripts before piping them to sh"}
Read [the install script](https://get.atlas.dev) first, or download the binary for your platform from the releases page.
:::

## Check the install

```bash title="terminal"
atlas --version
atlas doctor
```

`atlas doctor` checks the data folder, the port and your configuration, and prints one line per check.

## Upgrade

Upgrade the same way you installed. Data written by any 1.x version is readable by every later 1.x version.

:::check
Installed? Continue with [Configuration](./configuration).
:::
