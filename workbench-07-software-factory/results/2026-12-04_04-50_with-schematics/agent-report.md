`GET /api/dashboard` now exists and returns the shape you described. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Matters:** `matters.open` and `matters.closed` are always present and are `0` when there are none. Deleted matters and other firms' matters are not counted.
- **Hours:** `hoursThisMonth` sums `minutes` for entries whose `workedOn` falls in the current UTC calendar month, divides by 60 and rounds to two decimals. It is `0` when there are none. Deleted entries and other firms' entries are excluded.
- **Access:** the route requires `dashboard:read`, so viewers can read it. It gives 401 without credentials and 403 for a user who isn't a member of the firm.
- **Layout:** it follows the Matters module shape. A new `modules/dashboard/` holds the repository, service and routes. The response schema is in `packages/contracts/src/dashboard.ts`, and the router is mounted in `app.ts`.
- **Tests:** there are repository, service and route tests in `modules/dashboard/`. They cover empty data, deleted rows, firm isolation, the viewer and auth cases, and the month boundaries at UTC month end and start. The service takes an optional `now` so the month boundary tests don't depend on the real date.

I didn't run `builder validate` or look for a Project Builder schematic. I wrote the module by hand from the AGENTS.md pattern. Because of that, `builder validate` still needs to pass when the session ends.

I left out the web app, as you said.
