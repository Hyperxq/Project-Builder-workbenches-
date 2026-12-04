The default page size is now 25. A request without `pageSize` returns `pageSize: 25` and up to 25 items. The maximum is still 100, and an explicit `pageSize` works as before. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

The change is one line in `packages/contracts/src/common.ts`, where the shared pagination schema's default went from 20 to 25. The matters and clients lists both use that schema, so both pick it up.

I added a test to each of `matters.routes.test.ts` and `clients.routes.test.ts`. Each one creates 26 rows, requests the list with no `pageSize`, and checks for `pageSize: 25`, `total: 26` and 25 items.

The parties list (`GET /api/parties`) isn't paginated. It returns a plain array filtered by `matterId`, so it has no page size and I left it alone.
