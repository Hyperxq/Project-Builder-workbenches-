`GET /api/dashboard` is in place and returns `{ matters: { open, closed }, hoursThisMonth }`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Matter counts:** `open` and `closed` are always present and default to `0`. Deleted matters are not counted.
- **Hours this month:** the month window is computed in UTC. Entries on the first day of the next month fall outside it. The total of `minutes` is divided by 60 and rounded to two decimals.
- **Access:** only the requesting firm's data is counted. The route is guarded with `requireAuth` and `requireAccess('dashboard:read')`, so viewers can read it, a missing login gets 401, and a non-member gets 403.

The new code is in `apps/api/src/modules/dashboard/` (repository, service and routes), with the response shape in `packages/contracts/src/dashboard.ts`. The router is mounted in `app.ts`.

I added repository, service and route tests for the dashboard module. They cover:
- empty firm
- viewer access
- 401 and 403
- soft-deleted matters and entries
- another firm's data
- month boundaries
- rounding

I didn't use the pbuilder schematics; I followed the Matters module structure from `AGENTS.md` by hand. I didn't run `builder validate`, so the pipeline's check is the first time it will run.
