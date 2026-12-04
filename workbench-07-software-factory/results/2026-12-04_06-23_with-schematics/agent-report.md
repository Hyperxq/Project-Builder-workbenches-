`GET /api/dashboard` now returns `{ matters: { open, closed }, hoursThisMonth }`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, and `builder validate` reports no findings.

- **Counts:** `matters.open` and `matters.closed` are always present and are `0` when there are no matters. Deleted matters and other firms' matters are not counted.
- **Hours:** `hoursThisMonth` sums `minutes` for entries whose `workedOn` is in the current UTC calendar month, divides by 60 and rounds to two decimals. Deleted entries and entries from other months are left out.
- **Access:** the route requires `dashboard:read`, so viewers can see it. It answers 401 without credentials and 403 for a user who isn't a member of the firm.

I followed the existing module layout: a `DashboardSchema` contract in `packages/contracts`, and a `dashboard` module in the API with repository, service and routes. All queries go through `scoped()`. I added repository, service and route tests, as the repo rules require.

I did not use the `resource-slice` schematic. It adds a new CRUD resource with a table, which this read-only endpoint doesn't need.
