`GET /api/dashboard` is in place and returns `{ matters: { open, closed }, hoursThisMonth }`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Matters:** both counts are always present and are `0` when there are none. Deleted matters are not counted.
- **Hours:** `hoursThisMonth` sums `minutes` for entries whose `workedOn` is in the current UTC month, divides by 60 and rounds to two decimals. Entries from other months and deleted entries are not counted.
- **Scoping and access:** only the requesting firm's data is counted. The route requires `dashboard:read`, which viewers have. It answers 401 without credentials and 403 for a user who isn't a member of the firm.

I put it in a new `modules/dashboard/` with a repository, service and routes. The response schema is in `packages/contracts/src/dashboard.ts` and is exported from the index. The router is mounted in `app.ts`.

I added repository, service and route tests. They cover:
- the empty case, with zeros for everything;
- the 401, the 403 for an outsider and the 200 for a viewer;
- isolation between firms;
- deleted rows;
- the month boundaries, including the first and last day of the month;
- the rounding.
