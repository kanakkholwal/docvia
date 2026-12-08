---
title: Cloudflare Workers
description: Serve queries from Workers, with R2 as storage.
---

The query API runs on Workers close to your users, reading the same R2 bucket your ingest server writes to.

:::note
Ingest needs a long-lived process for batching, so it stays on a server. Workers only answer queries.
:::

## Set up the bucket

1. Create an R2 bucket in the Cloudflare dashboard.
2. Point your ingest server at it with `storage.bucket` and `storage.endpoint`.
3. Send a test event and check that a file appears under `events/`.

## Configure the Worker

```toml title="wrangler.toml"
name = "atlas"
main = "node_modules/@atlas/worker/index.js"
compatibility_date = "2026-10-01"

[[r2_buckets]]
binding = "EVENTS"
bucket_name = "acme-events"
```

### Secrets

Queries need an API key. Store it as a secret, not in `wrangler.toml`:

```bash title="terminal"
npx wrangler secret put ATLAS_API_KEY
```

## Deploy

```bash title="terminal"
npx wrangler deploy
```

### Check it

```bash title="terminal"
curl "https://atlas.example.workers.dev/v1/query?sql=select%201" \
  -H "authorization: Bearer $ATLAS_API_KEY"
```

:::check
A `200` with `[{ "1": 1 }]` means the Worker can read the bucket.
:::
