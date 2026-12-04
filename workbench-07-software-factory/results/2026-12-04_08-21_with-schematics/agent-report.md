`GET /api/dashboard` is in place and returns the shape you specified. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate`.

- **Matters:** `open` and `closed` are always present and default to `0`. Deleted matters and other firms' matters aren't counted.
- **Hours:** it sums `minutes` for entries whose `workedOn` falls in the current UTC calendar month, divides by 60 and rounds to two decimals. Deleted entries and other months are excluded, and the result is `0` when there are none.
- **Access:** the route uses `requireAuth` and `requireAccess('dashboard:read')`. Viewers can read it, a missing login gets 401, and a non-member gets 403.

I followed the existing module layout: a new `modules/dashboard/` with repository, service and routes, plus the response schema in `packages/contracts/src/dashboard.ts`, exported from `index.ts` and mounted in `app.ts`. I didn't use a Project Builder schematic, since this is a one-off read endpoint rather than a repeated resource.

I added repository, service and route tests. They cover:
- empty firms
- the month boundaries
- rounding
- deleted rows
- other firms' data
- the 401 and 403 cases
- a viewer reading the dashboard
