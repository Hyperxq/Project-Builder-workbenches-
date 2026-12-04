`GET /api/dashboard` now works and returns `{ matters: { open, closed }, hoursThisMonth }`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Matters:** `open` and `closed` are both always present and default to 0. Deleted matters and other firms' matters aren't counted.
- **Hours:** I sum `minutes` for time entries whose `workedOn` falls in the current UTC calendar month, then divide by 60 and round to two decimals. Deleted entries and other firms' entries are excluded.
- **Access:** I registered it as `dashboard:read` behind `requireAuth` and `requireAccess`, so viewers can read it. No credentials gives 401 and a non-member gets 403.

An entry still counts toward the hours if its matter was deleted. The request didn't say either way, so I only filtered on the entry's own deleted state.

The new module is in `apps/api/src/modules/dashboard/`, with repository, service, routes and a test file for each. The response schema is in `packages/contracts/src/dashboard.ts`, and the router is mounted in `app.ts`. The tests cover the empty case, the month boundaries, rounding, firm isolation, viewer access, 401 and 403.
