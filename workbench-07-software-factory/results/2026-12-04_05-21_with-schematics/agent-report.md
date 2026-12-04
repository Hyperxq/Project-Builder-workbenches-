`GET /api/dashboard` now exists and returns `{ matters: { open, closed }, hoursThisMonth }`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I did not run `builder validate`, which the pipeline runs when the session ends.

- **Matter counts:** both counts are always present and are `0` when there are none. Deleted matters are left out.
- **Hours:** the sum covers entries whose `workedOn` falls in the current UTC calendar month. It is divided by 60 and rounded to two decimals. Deleted entries and entries from other months are left out.
- **Firm and access:** only the requesting firm's data is counted. The route uses `requireAuth` and `requireAccess('dashboard:read')`, so viewers get 200, missing credentials get 401 and non-members get 403.
- **Module layout:** I followed the Matters layout in a new `modules/dashboard/` folder with repository, service and routes. The response shape (`Dashboard`) is in `packages/contracts/src/dashboard.ts` and exported from the contracts index. The router is mounted in `app.ts`.
- **Tests:** there are repository, service and route tests. They cover:
  - empty firms;
  - the month boundaries;
  - rounding;
  - deleted records;
  - isolation between firms;
  - 401, 403 and viewer access.

The service takes an optional `now` argument. The service tests use it to pin the month, and the route does not pass it.

I left a redundant `expect(await db('matters').count()).toBeTruthy()` line in the last route test. It can be deleted.
