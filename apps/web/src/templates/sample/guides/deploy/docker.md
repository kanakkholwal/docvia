---
title: Docker
description: One container for ingest and queries.
---

```yaml title="compose.yaml"
services:
  lumen:
    image: ghcr.io/lumen/lumen:latest
    ports: ["4100:4100"]
    volumes: ["./lumen-data:/data"]
    environment:
      LUMEN_DATA: /data
```

```bash
docker compose up -d
```
