---
title: CLI
description: Every lumen command and flag.
---

## lumen dev

Starts a local server with hot config reload.

| Flag | Default | Description |
| --- | --- | --- |
| `--port` | `4100` | Port to listen on |
| `--data` | `./lumen-data` | Where events are written |

## lumen query

Runs one query and prints a table.

```bash
lumen query "select count(*) from events"
```

## lumen compact

Merges small files into hourly ones. Safe to run while ingesting.
