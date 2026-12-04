`GET /api/dashboard` now answers 200 with `{ matters: { open, closed }, hoursThisMonth }`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass (189 API tests, 27 web tests), and `builder validate` reports no findings.

- **Matters:** both counts are always present and are `0` when there are none. Deleted matters and other firms' matters are not counted.
- **Hours:** the service sums `minutes` for entries whose `workedOn` falls in the current UTC month, divides by 60 and rounds to two decimals. Entries from other months, deleted entries and other firms' entries are excluded. The result is `0` when there are none.
- **Access:** the route is guarded by `requireAuth` and `requireAccess('dashboard:read')`, so viewers can read it. Without credentials it answers 401, and a user outside the firm gets 403.

I followed the module layout in AGENTS.md, with a repository, service and routes under `apps/api/src/modules/dashboard/`. It's mounted in `app.ts`. The response shape is in a new `packages/contracts/src/dashboard.ts`, exported from `index.ts`. I wrote this by hand and did not run a Project Builder schematic.

I added repository, service and route tests. They cover the 401 and 403 cases, a viewer reading the dashboard, month boundaries and other firms' data. The month-boundary and rounding checks use a fixed date.
