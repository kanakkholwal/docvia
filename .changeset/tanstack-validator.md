---
"@docvia/cli": patch
---

`docvia init` on TanStack Start uses `createServerFn().validator()`, the method TanStack Start 1.170 ships; the generated docs route called `.inputValidator()`, which 1.170 removed, so every docs page answered 500.
