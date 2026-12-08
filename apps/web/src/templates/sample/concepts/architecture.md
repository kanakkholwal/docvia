---
title: Architecture
description: How ingest, storage and queries fit together.
---

Lumen has three parts that run in one process.

| Part | What it does | Where data lives |
| --- | --- | --- |
| Ingest | Validates and batches events | Memory, then disk |
| Storage | Writes Parquet files per hour | Your bucket |
| Query | Plans SQL across files | Nowhere: it reads on demand |

## Ingest

Events are validated against their schema, batched for up to one second, and
flushed as a single file.

:::info
Batching trades one second of latency for 50 times fewer files.
:::

## Storage

Files are partitioned by hour, so a query over the last day reads 24 files, not
the whole history.

## Query

The planner prunes files by time and by column before reading a single byte.
