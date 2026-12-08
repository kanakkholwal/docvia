---
title: Quickstart
description: Install Atlas, send an event and query it back in about five minutes.
---

This guide runs Atlas on your machine, sends one event and reads it back.
You need Node.js 20 or later.

## Install the CLI

```npm
npm install -g @atlas/cli
```

Check that it is on your `PATH`:

```bash title="terminal"
atlas --version
```

## Start a local server

```bash title="terminal"
atlas dev --data ./atlas-data
```

The server listens on `http://localhost:4100` and writes events to `./atlas-data`.

### Change the port

Pass `--port`, or set `ATLAS_PORT` in your environment:

```bash title="terminal"
ATLAS_PORT=5000 atlas dev
```

### Keep data between runs

`./atlas-data` survives restarts. Delete the folder to start fresh.

:::warning
`atlas dev` has no authentication. Do not expose it to the internet; use a [deployment](./guides/deploy/docker) instead.
:::

## Send an event

An event needs a `name`. Everything else is optional and free-form.

:::code-group

```ts tab="fetch" title="send.ts"
await fetch("http://localhost:4100/v1/events", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ name: "signup", userId: "u_42", plan: "pro" }),
});
```

```bash tab="curl"
curl -X POST http://localhost:4100/v1/events \
  -H "content-type: application/json" \
  -d '{"name":"signup","userId":"u_42","plan":"pro"}'
```

:::

### Send a batch

Send an array to write up to 1,000 events in one request:

```json title="batch.json"
[
  { "name": "page_view", "path": "/pricing" },
  { "name": "page_view", "path": "/docs" }
]
```

## Query it back

```sql
select name, count(*) as total
from events
where time > now() - interval '1 day'
group by name;
```

| name | total |
| --- | --- |
| `signup` | 1 |
| `page_view` | 2 |

:::check
That is the whole loop: send, store, query. Next, read how [events](./concepts/events) are shaped.
:::
