`GET /api/dashboard` is in place and returns `{ matters: { open, closed }, hoursThisMonth }`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Matters:** `open` and `closed` are counted by status, are always present (`0` when there are none), and leave out deleted matters.
- **Hours:** `hoursThisMonth` sums `minutes` for entries whose `workedOn` falls in the current UTC calendar month. It divides by 60, rounds to two decimals, and ignores deleted entries. It is `0` when there are none.
- **Firm scope:** both queries go through `scoped()`, so only the requesting firm's data is counted.
- **Access:** the route uses `requireAuth` and `requireAccess('dashboard:read')`. The check only looks at the verb, so viewers are allowed. With no credentials it answers 401, and a user outside the firm gets 403.

It follows the Matters module layout:
- **Contract:** `packages/contracts/src/dashboard.ts`, exported from `index.ts`.
- **API module:** `apps/api/src/modules/dashboard/`, with a repository, service and routes. The router is mounted in `app.ts`.
- **Tests:** repository, service and route tests.

The tests cover the zero case, deleted rows, other firms' data, the month boundaries including December, viewer access, 401 and 403. `getDashboard` takes an optional `now` so the month boundaries can be tested without depending on the real date.

I did not touch the web app, as you asked. I also did not run `builder validate`.
