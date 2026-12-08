---
title: Cloudflare Workers
description: Run the query API on Workers, with R2 as storage.
---

```toml title="wrangler.toml"
name = "lumen"
main = "node_modules/@lumen/worker/index.js"
compatibility_date = "2026-10-01"

[[r2_buckets]]
binding = "EVENTS"
bucket_name = "acme-events"
```

```bash
npx wrangler deploy
```

:::note
Ingest needs a long-lived process for batching; run it on a server and point Workers at the same bucket.
:::
