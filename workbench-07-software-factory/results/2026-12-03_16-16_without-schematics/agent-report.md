`GET /api/dashboard` now answers 200 with `{ matters: { open, closed }, hoursThisMonth }`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Matter counts:** `open` and `closed` are always present and are `0` when there are none. Deleted matters are not counted.
- **Hours:** the service sums `minutes` for entries whose `workedOn` falls in the current UTC calendar month, divides by 60 and rounds to two decimals. Deleted entries and other months are excluded, and it returns `0` when nothing matches.
- **Scoping and access:** only the requesting firm's data is counted. The route uses `requireAuth` and `requireAccess('dashboard:read')`, so viewers can see it, no credentials gives 401, and a non-member gets 403.

I followed the Matters layout: a new `modules/dashboard/` with repository, service and routes, plus a `DashboardSchema` in `packages/contracts/src/dashboard.ts`. The router is mounted in `app.ts`. There are repository, service and route tests, covering tenant isolation, deleted rows, month boundaries, rounding and the 401/403 cases.

I did not add a `dashboard` entry to the `ROLE_VERBS` table, because it only checks the verb (`read`) and not the resource name.
