`GET /api/dashboard` now returns `{ matters: { open, closed }, hoursThisMonth }` for the requesting firm. `pnpm typecheck`, `pnpm lint`, `pnpm test` and `builder validate` all pass.

- **Matter counts:** `open` and `closed` are always present and are `0` when there are none. Deleted matters are not counted.
- **Hours:** `hoursThisMonth` sums the minutes of entries whose `workedOn` falls in the current UTC calendar month. It divides by 60 and rounds to two decimals. Deleted entries are not counted, and it is `0` when there are none.
- **Access:** viewers get 200. A request without credentials gets 401, and a user who isn't in the firm gets 403. It uses a new `dashboard:read` action, which viewers already have through the read verb.
- **Structure:** I followed the existing module layout: a `dashboard` module with repository, service and routes, plus a `DashboardSchema` in `packages/contracts`. I wrote the module by hand rather than with the `resource-slice` schematic, since there is no new table.
- **Tests:** I added repository, service and route tests. They cover tenant isolation, deleted rows, month boundaries and rounding, the empty firm, and the 401/403/viewer cases.
