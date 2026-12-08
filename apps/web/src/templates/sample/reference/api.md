---
title: HTTP API
description: Send and query events over HTTP.
---

The API speaks JSON over HTTPS. Base URL: `http://localhost:4100` in development.

## Authentication

Send an API key as a bearer token. `atlas dev` accepts any key.

```bash title="terminal"
curl http://localhost:4100/v1/health -H "authorization: Bearer $ATLAS_API_KEY"
```

## Events

### POST /v1/events

Accepts one event or an array of up to 1,000.

```bash title="terminal"
curl -X POST http://localhost:4100/v1/events \
  -H "content-type: application/json" \
  -d '{"name":"signup","userId":"u_42"}'
```

#### Response

```json title="202 Accepted"
{ "accepted": 1, "rejected": [] }
```

Rejected events come back with their index and an [error code](./errors):

```json title="202 Accepted"
{ "accepted": 1, "rejected": [{ "index": 1, "code": "invalid_event" }] }
```

## Queries

### POST /v1/query

```json title="request"
{ "sql": "select count(*) from events", "timeoutMs": 10000 }
```

```json title="response"
{ "columns": ["count"], "rows": [[1284]], "elapsedMs": 12 }
```

#### Parameters

| Field | Type | Default | Notes |
| --- | --- | --- | --- |
| `sql` | string | | Required |
| `timeoutMs` | number | `30000` | Capped at 30 seconds |
| `format` | `"json"` or `"csv"` | `"json"` | CSV streams rows as they are read |

### GET /v1/query

The same as `POST`, with `sql` in the query string. Handy for links and dashboards.

## Rate limits

| Endpoint | Limit |
| --- | --- |
| `/v1/events` | 100 requests per second per key |
| `/v1/query` | 10 concurrent queries per key |

:::warning
Over the limit, the API answers `429` with a `retry-after` header. Back off for that many seconds.
:::
