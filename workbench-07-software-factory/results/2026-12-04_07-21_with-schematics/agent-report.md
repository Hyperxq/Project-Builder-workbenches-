`GET /api/dashboard` now answers 200 with `{ matters: { open, closed }, hoursThisMonth }`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Matter counts:** `open` and `closed` are always present and are `0` when there are none. Deleted matters and other firms' matters are left out.
- **Hours:** the current month is worked out in UTC. Deleted entries and entries from other months are left out. The total is divided by 60 and rounded to two decimals, and it is `0` when there are none.
- **Access:** the route uses the same auth checks as the other routes, with a new `dashboard:read` action. Viewers can read it, no credentials gives 401, and a user outside the firm gets 403.

I didn't use the pbuilder schematics. I wrote the module by hand, following the Matters pattern in AGENTS.md.

The new code is in `apps/api/src/modules/dashboard/` (repository, service, routes), and `app.ts` mounts it. I added a `Dashboard` schema in `packages/contracts/src/dashboard.ts`. There are repository, service and route tests, as AGENTS.md requires.

Time entries are counted even if their matter was deleted. Your spec doesn't say either way, so I left that as is.
