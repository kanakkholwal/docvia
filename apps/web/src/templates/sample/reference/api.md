---
title: HTTP API
description: Send and query events over HTTP.
---

## POST /v1/events

Accepts one event or an array of up to 1,000.

```bash
curl -X POST http://localhost:4100/v1/events   -H "content-type: application/json"   -d '{"name":"signup","userId":"u_42"}'
```

## POST /v1/query

```json title="request"
{ "sql": "select count(*) from events" }
```

```json title="response"
{ "columns": ["count"], "rows": [[1284]], "elapsedMs": 12 }
```
