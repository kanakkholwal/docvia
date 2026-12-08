---
title: Errors
description: Error codes the API returns, what they mean and how to fix them.
---

Every error has the same shape:

```json title="error.json"
{ "error": { "code": "query_timeout", "message": "The query ran longer than 30 seconds." } }
```

## Codes

| Code | Status | Meaning |
| --- | --- | --- |
| `invalid_event` | 400 | The event has no `name` or is not an object |
| `invalid_sql` | 400 | The query does not parse |
| `unauthorized` | 401 | The API key is missing or wrong |
| `batch_too_large` | 413 | More than 1,000 events in one request |
| `rate_limited` | 429 | Too many requests; see `retry-after` |
| `query_timeout` | 504 | The query ran longer than 30 seconds |

## Fixing common errors

### invalid_event

Check that each event is an object with a string `name`. Arrays nested inside an array are not unwrapped.

### query_timeout

:::tip{title="Debugging a timeout"}
Add a `where time > ...` filter: it lets the planner skip whole files.
:::

If the query still times out:

1. Select fewer columns.
2. Narrow the time range.
3. Run `atlas compact` if many small files have piled up.

### rate_limited

Batch events instead of sending one per request. One request with 500 events counts once.
