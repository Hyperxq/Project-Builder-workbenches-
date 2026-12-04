`GET /api/dashboard` is in place. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, and I didn't run `builder validate`.

- **Response:** it returns `{ matters: { open, closed }, hoursThisMonth }`. Both matter counts are always present and are `0` when there are none. Deleted matters and deleted entries aren't counted, and only the requesting firm's data is.
- **Month and rounding:** `hoursThisMonth` sums `minutes` for entries whose `workedOn` falls in the current UTC calendar month, divides by 60 and rounds to two decimals.
- **Access:** the route requires `dashboard:read`, so viewers can read it. It returns 401 without credentials and 403 for a user who doesn't belong to the firm.
- **Code:** it follows the Matters shape, as a new `dashboard` module with repository, service and routes. The response schema is in `packages/contracts/src/dashboard.ts`, exported from `index.ts`. The router is mounted in `app.ts`.
- **Tests:** there are repository, service and route tests. They cover the zero case, deleted rows, other firms' data, month boundaries, rounding, viewer access, and the 401 and 403 cases.

The service takes an optional `now` so the month boundary and rounding can be tested without depending on the real date.

I made no web app changes.
