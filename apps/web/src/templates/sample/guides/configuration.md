---
title: Configuration
description: Every option in atlas.config.ts, with defaults and examples.
---

Atlas reads `atlas.config.ts` from the folder it starts in. Every option is optional.

```ts title="atlas.config.ts"
import { defineConfig } from "@atlas/cli";

export default defineConfig({
  storage: { bucket: "s3://acme-events" },
  retention: "90d",
  batch: { maxEvents: 10_000, maxWaitMs: 1000 },
});
```

## Options

| Option | Default | Notes |
| --- | --- | --- |
| `storage.bucket` | `./atlas-data` | Any S3-compatible URL or a local path |
| `retention` | `"30d"` | Files older than this are deleted hourly |
| `batch.maxEvents` | `5000` | Flush when a batch reaches this size |
| `batch.maxWaitMs` | `1000` | Or after this long, whichever comes first |
| `ingest.keepIp` | `false` | Store the sender's IP address on each event |

## Storage

### Local folder

The default. Good for development and single-machine installs.

### S3-compatible buckets

Set `storage.bucket` to an `s3://` URL. Credentials come from the usual environment variables:

```bash title=".env"
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=eu-west-1
```

#### Cloudflare R2 and MinIO

Add `storage.endpoint` with the provider's URL. R2 ignores the region.

## Retention

Retention takes a number and a unit: `"12h"`, `"30d"` or `"1y"`.

:::danger
Lowering `retention` deletes files on the next hourly sweep. There is no undo.
:::

## Environment variables

Every option can also come from the environment, which wins over the file:

- `ATLAS_BUCKET` sets `storage.bucket`.
- `ATLAS_RETENTION` sets `retention`.
- `ATLAS_PORT` sets the port, which has no config equivalent.
