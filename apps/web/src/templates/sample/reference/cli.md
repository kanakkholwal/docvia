---
title: CLI
description: Every atlas command and its flags.
---

```bash title="terminal"
atlas <command> [flags]
```

Every command reads `atlas.config.ts` from the current folder. Global flags:

| Flag | Description |
| --- | --- |
| `--config <path>` | Use another config file |
| `--quiet` | Print errors only |

## atlas dev

Starts a local server and reloads when the config changes.

| Flag | Default | Description |
| --- | --- | --- |
| `--port` | `4100` | Port to listen on |
| `--data` | `./atlas-data` | Where events are written |

## atlas query

Runs one query and prints a table.

```bash title="terminal"
atlas query "select count(*) from events"
```

### Output formats

| Flag | Output |
| --- | --- |
| `--json` | One JSON array |
| `--csv` | CSV with a header row |

### Reading from a file

```bash title="terminal"
atlas query --file report.sql
```

## atlas compact

Merges small files into hourly ones. Safe to run while ingesting.

:::tip
Compaction runs on its own every hour. Run it by hand after importing old data.
:::

## atlas doctor

Checks the data folder, the port and the configuration, and exits non-zero when one fails.
