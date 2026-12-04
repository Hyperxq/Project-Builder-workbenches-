The default page size is now 25. It's changed in one place, `PaginationQuerySchema` in `packages/contracts/src/common.ts`. Matters and clients both use that schema, so both lists pick it up. The maximum is still 100, and an explicit `pageSize` works as before. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

I added a test in `clients.routes.test.ts`. It creates 26 clients, requests the list with no `pageSize`, and checks for `pageSize: 25`, `total: 26` and 25 items.

The parties list (`GET /api/parties`) isn't affected. It has no pagination: it takes a `matterId` and returns every row as a plain array. If you want it paginated, that's a separate change.
