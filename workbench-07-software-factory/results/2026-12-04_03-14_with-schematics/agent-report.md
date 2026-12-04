`GET /api/dashboard` now returns `{ matters: { open, closed }, hoursThisMonth }`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate` or look for a schematic, because I wrote the module by hand. The pipeline will run `builder validate` when the session ends.

- **Module:** it follows the matters layout, in `apps/api/src/modules/dashboard/` with repository, service and routes. The response shape is in `packages/contracts/src/dashboard.ts`, and the router is mounted in `app.ts`. Both queries go through `scoped()`, so only the requesting firm's data counts and deleted rows are left out.
- **Access:** the route uses `requireAuth` and `requireAccess('dashboard:read')`. Viewers can read it, a missing login gets 401, and a non-member gets 403.
- **Month:** `hoursThisMonth` sums `minutes` where `workedOn` is on or after the first of the current UTC month and before the first of the next. It divides by 60 and rounds to two decimals.
- **Tests:** repository, service and route tests cover:
  - empty firms
  - other firms' data
  - deleted rows
  - month boundaries, including the December-to-January rollover
  - viewer access
  - the 401 and 403 cases

The service takes an optional `now` argument, which the month-boundary tests use.
