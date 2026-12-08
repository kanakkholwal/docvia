---
title: Docker
description: One container for ingest and queries, with Compose or plain Docker.
---

The `ghcr.io/atlas/atlas` image runs ingest and queries together. It is the simplest production setup.

## Compose

```yaml title="compose.yaml"
services:
  atlas:
    image: ghcr.io/atlas/atlas:latest
    ports: ["4100:4100"]
    volumes: ["./atlas-data:/data"]
    environment:
      ATLAS_DATA: /data
```

```bash title="terminal"
docker compose up -d
```

## Health checks

The image answers `GET /healthz` with `200` once it can write to storage.

```yaml title="compose.yaml"
healthcheck:
  test: ["CMD", "wget", "-qO-", "http://localhost:4100/healthz"]
  interval: 10s
```

## Resources

| Events per second | CPU | Memory |
| --- | --- | --- |
| Up to 2,000 | 1 | 512 MB |
| Up to 10,000 | 2 | 1 GB |
| More | Run several containers behind a load balancer | |

:::info
Several containers can share one bucket. Each writes its own files, and queries read them all.
:::
