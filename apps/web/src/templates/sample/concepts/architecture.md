---
title: Architecture
description: How ingest, storage and queries fit together inside one process.
---

Atlas has three parts that run in one process and share nothing but files.

| Part | What it does | Where data lives |
| --- | --- | --- |
| Ingest | Validates and batches events | Memory, then disk |
| Storage | Writes Parquet files per hour | Your bucket |
| Query | Plans SQL across files | Nowhere: it reads on demand |

## Ingest

Ingest accepts events over HTTP, checks each one and appends it to a batch.

### Validation

An event is rejected when:

- it is not a JSON object,
- it has no `name`, or
- it is larger than 64 KB once encoded.

Rejected events never reach storage. The response lists each one with its [error code](../reference/errors).

### Batching

A batch is flushed when it reaches `batch.maxEvents` events or `batch.maxWaitMs` milliseconds, whichever comes first.

> A larger batch writes fewer, bigger files, which makes queries faster. A shorter wait makes events visible sooner.

## Storage

Each flush writes one Parquet file under a path keyed by hour:

```text title="bucket layout"
events/
  2026/12/08/14/batch-0001.parquet
  2026/12/08/14/batch-0002.parquet
  2026/12/08/15/batch-0001.parquet
```

### Compaction

Once an hour closes, Atlas merges its small files into one.

#### When compaction runs

Five minutes after the hour ends, so late batches still land in it.

#### What happens to the originals

They are deleted after the merged file is written and verified.

### Retention

Files older than `retention` are deleted by an hourly sweep. See [Configuration](../guides/configuration).

## Query

The query engine reads only what a query needs.

### Pruning

1. **Time.** A `where time > ...` filter skips whole hours.
2. **Columns.** Only the columns you select are read from each file.
3. **Statistics.** Parquet row-group statistics skip blocks that cannot match.

### Caching

Recent hours are cached in memory, so dashboards that refresh every minute rarely touch the bucket.

:::info
Queries never block ingest: they read closed files and the current in-memory batch, never a file being written.
:::
