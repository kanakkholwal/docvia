---
title: Events
description: The shape of an event and the fields Lumen adds.
---

An event is a JSON object with a `name`. Everything else is up to you.

```json title="event.json"
{
  "name": "checkout_completed",
  "userId": "u_42",
  "amount": 4900,
  "currency": "EUR"
}
```

## Fields Lumen adds

1. `time`: when the server received the event, if you did not send one.
2. `id`: a sortable unique id.
3. `ingestedAt`: when the batch was written.

:::warning
Field names are case sensitive: `userId` and `userid` are two columns.
:::
