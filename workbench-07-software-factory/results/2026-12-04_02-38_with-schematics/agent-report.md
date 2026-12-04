`GET /api/dashboard` is in place and returns `{ matters: { open, closed }, hoursThisMonth }` as specified. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass (192 API tests, 24 web tests). `builder validate` reported no findings, but it printed a dry-run warning saying nothing is written to the workspace, so I'm not certain it checked the files I added.

- **Counts and hours:** matters are counted by status, with both keys always present as `0` when empty. Time entries are summed for the current UTC calendar month, divided by 60 and rounded to two decimals. Deleted rows and other firms' data are excluded.
- **Auth:** the route requires login plus `dashboard:read`, so viewers can see it. No credentials gives 401 and a non-member gets 403.
- **Where it lives:** a new `modules/dashboard/` with repository, service and routes, following the Matters layout. The response shape is in `packages/contracts/src/dashboard.ts`, and the router is mounted in `app.ts`.
- **Tests:** there are repository, service and route tests. They cover the empty case, deleted rows, other firms' data, the month boundaries, rounding, and the 401, 403 and viewer cases.

I didn't use the `resource-slice` schematic because it adds a full CRUD resource with a table and web page, which this read-only endpoint doesn't need.
