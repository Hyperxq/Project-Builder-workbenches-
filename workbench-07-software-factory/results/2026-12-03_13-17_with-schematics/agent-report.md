The default page size for every list endpoint is now 25. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass (API 78 tests, web 7 tests).

- **Default change:** `PaginationQuerySchema` in `packages/contracts/src/common.ts` sets `pageSize` to `.default(25)`. Clients and matters both extend it, so both lists pick this up. The max stays at 100 and explicit `pageSize` values are unchanged.
- **Tests:**
  - The clients default test now expects 25.
  - A new test creates 26 clients and checks that a request without `pageSize` returns `pageSize: 25`, 25 items on page 1, and the remaining item on page 2.
  - The matters list test that asserted the old default of 20 now expects 25.

I didn't touch the web app. Its handlers and hooks still default to 10, but it always sends an explicit size, so that doesn't change.
