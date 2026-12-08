---
title: Events
description: The shape of an event and the fields Atlas adds.
---

An event is a JSON object with a `name`. Everything else is up to you.

```json title="event.json"
{
  "name": "checkout_completed",
  "userId": "u_42",
  "plan": "pro",
  "amount": 49
}
```

## Schema

### Required fields

| Field | Type | Notes |
| --- | --- | --- |
| `name` | string | 1 to 100 characters, `snake_case` by convention |

### Fields Atlas adds

| Field | Type | Notes |
| --- | --- | --- |
| `time` | timestamp | When Atlas received the event, unless you send one |
| `id` | string | A sortable unique ID |
| `ip` | string | Dropped unless `ingest.keepIp` is set |

:::tip{title="Send your own time"}
For events recorded offline, send `time` as an ISO 8601 string. Atlas keeps it as long as it is within the last 7 days.
:::

## Properties

Any other field is a property. Properties are stored as columns, so a new property becomes a new column the first time it appears.

### Types

- Strings, numbers and booleans are stored as they are.
- Nested objects are flattened with dots: `{ "cart": { "items": 3 } }` becomes `cart.items`.
- Arrays are stored as JSON strings.

### Naming

Keep property names stable. Renaming `plan` to `planName` leaves two columns, and old queries keep reading the first.

:::danger
Do not send passwords, tokens or full card numbers as properties. Atlas stores every property as you send it.
:::
