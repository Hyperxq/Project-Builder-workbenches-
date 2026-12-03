`GET /api/dashboard` now exists and returns `{ matters: { open, closed }, hoursThisMonth }`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate`, which the pipeline will run at the end. I also didn't use a Project Builder schematic and wrote the module by hand, copying the shape of the existing modules.

- **Matters:** both counts are always present and are `0` when there are none. Deleted matters and other firms' matters are not counted.
- **Hours:** it sums `minutes` for entries whose `workedOn` falls in the current UTC calendar month, divides by 60 and rounds to two decimals. Deleted entries, other months and other firms are excluded.
- **Access:** the route uses `requireAuth` and `requireAccess('dashboard:read')`. Viewers can read it, a request without credentials gets 401, and a user outside the firm gets 403.
- **Code:** the new module is in `apps/api/src/modules/dashboard/` and is mounted in `app.ts`. The response schema is in `packages/contracts/src/dashboard.ts` and exported from `index.ts`.
- **Tests:** repository, service and route tests are included. They cover the empty case, status counts, month boundaries, rounding, soft-deleted rows, firm isolation, and the 401 and 403 responses.

The web app is unchanged.
