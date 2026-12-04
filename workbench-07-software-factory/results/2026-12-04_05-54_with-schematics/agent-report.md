`GET /api/dashboard` now answers 200 with `{ matters: { open, closed }, hoursThisMonth }`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate`, and I didn't use the pbuilder schematics. I hand-wrote the module on the Matters pattern from `AGENTS.md`.

- **Matters:** `open` and `closed` are counted per status, both `0` when there are none. Deleted matters and other firms' matters are excluded.
- **Hours:** I sum the `minutes` of the firm's entries whose `workedOn` falls in the current UTC month, divide by 60 and round to two decimals. Deleted entries and other months are excluded. It is `0` when there are none.
- **Access:** the route uses `requireAuth` and `requireAccess('dashboard:read')`. Viewers get 200, no credentials get 401, and a non-member gets 403.

The code is in a new `modules/dashboard` folder (repository, service, routes) with a `DashboardSchema` contract in `packages/contracts/src/dashboard.ts`. The router is mounted in `app.ts`. Each layer has its own test file, including tests of the month boundaries, the rounding, and tenant isolation.
