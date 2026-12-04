`GET /api/dashboard` is in place and returns `{ matters: { open, closed }, hoursThisMonth }`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Matters:** `open` and `closed` are both always present and default to `0`. Deleted matters are not counted.
- **Hours:** the service sums the firm's time entries whose `workedOn` falls in the current UTC month, divides by 60 and rounds to two decimals. Deleted entries and other months are excluded, and the result is `0` when there are none.
- **Scoping and access:** the queries go through `scoped()`, so only the requesting firm's data is counted. The route uses `requireAuth` and `requireAccess('dashboard:read')`, so viewers can read it, a missing login gets 401 and a user outside the firm gets 403.
- **Structure:** the response shape is in `packages/contracts/src/dashboard.ts`. The rest follows the Matters layout under `apps/api/src/modules/dashboard/`, and the router is mounted in `app.ts`.
- **Tests:** repository, service and route tests, as AGENTS.md requires. They cover empty data, deleted rows, other firms, the month boundaries, rounding, viewer access, and the 401 and 403 cases.

I did not use a Project Builder schematic. The task was one small endpoint, and I wrote it by hand following the AGENTS.md layout. I did not run `builder validate`.
