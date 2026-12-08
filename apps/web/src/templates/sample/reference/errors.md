---
title: Errors
description: Error codes the API returns and how to fix them.
---

| Code | Status | Meaning |
| --- | --- | --- |
| `invalid_event` | 400 | The event has no `name` or is not an object |
| `batch_too_large` | 413 | More than 1,000 events in one request |
| `query_timeout` | 504 | The query ran longer than 30 seconds |

:::tip{title="Debugging a timeout"}
Add a `where time > ...` filter: it lets the planner skip whole files.
:::
