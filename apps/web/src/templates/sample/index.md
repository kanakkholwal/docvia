---
title: Introduction
description: Atlas collects product events, stores them cheaply and answers questions about them in milliseconds.
---

Atlas is an open-source event store. You send it JSON events, it keeps them in
columnar files in your own bucket, and you query them with a small SQL dialect.

## Why Atlas

- **One binary.** Ingest, storage and queries run in a single process.
- **Your storage.** Events land in your own bucket as Parquet files.
- **Plain SQL.** No query builder to learn; `select`, `where` and `group by` cover most questions.

## How it fits together

1. Your app sends events to `POST /v1/events`.
2. Atlas batches them and writes one Parquet file per hour.
3. Queries read only the hours and columns they need.

Read [Architecture](./concepts/architecture) for the details.

## Where to start

| If you want to | Read |
| --- | --- |
| Send your first event | [Quickstart](./quickstart) |
| Run Atlas in production | [Deploy](./guides/deploy/cloudflare) |
| Look up an endpoint | [HTTP API](./reference/api) |

:::note
Atlas is in beta. The event format is stable; the query dialect may still gain functions.
:::
