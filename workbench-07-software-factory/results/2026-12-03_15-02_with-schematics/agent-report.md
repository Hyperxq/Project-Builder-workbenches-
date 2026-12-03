The default page size is now 25. A request without `pageSize` gets `pageSize: 25` and up to 25 items. The maximum is still 100, and an explicit `pageSize` works as before. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

I changed one line, in `packages/contracts/src/common.ts`. Both paginated list endpoints, matters and clients, take their default from that shared schema.

I added a "defaults to 25 items per page" test to the matters and clients route tests. Each one creates 27 records and checks that the default response has `pageSize: 25`, `total: 27` and 25 items.

The parties list (`GET /api/parties`) is not paginated. It takes a `matterId` and returns a plain array of all that matter's parties, so the new default doesn't affect it. I left it alone, because adding pagination would change its response shape.
