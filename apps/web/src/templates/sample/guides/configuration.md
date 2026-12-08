---
title: Configuration
description: Every option in lumen.config.ts, with defaults.
---

```ts title="lumen.config.ts"
import { defineConfig } from "@lumen/cli";

export default defineConfig({
  storage: { bucket: "s3://acme-events" },
  retention: "90d",
  batch: { maxEvents: 10_000, maxWaitMs: 1000 },
});
```

| Option | Default | Notes |
| --- | --- | --- |
| `storage.bucket` | `./lumen-data` | Any S3-compatible URL or a local path |
| `retention` | `"30d"` | Files older than this are deleted hourly |
| `batch.maxEvents` | `5000` | Flush when a batch reaches this size |
| `batch.maxWaitMs` | `1000` | Or after this long, whichever comes first |

:::danger
Lowering `retention` deletes files on the next hourly sweep. There is no undo.
:::
