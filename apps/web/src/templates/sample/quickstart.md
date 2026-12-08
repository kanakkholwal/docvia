---
title: Quickstart
description: Install Lumen, send an event and query it back.
---

## Install

```npm
npm install -g @lumen/cli
```

## Start a local server

```bash title="terminal"
lumen dev --data ./lumen-data
```

The server listens on `http://localhost:4100` and writes events to `./lumen-data`.

## Send an event

```ts title="send.ts"
await fetch("http://localhost:4100/v1/events", {
  method: "POST",
  body: JSON.stringify({ name: "signup", userId: "u_42", plan: "pro" }),
});
```

## Query it

```sql
select name, count(*) as total
from events
where time > now() - interval '1 day'
group by name;
```

:::check
That is the whole loop: send, store, query. Next, read how [events](./concepts/events) are shaped.
:::
