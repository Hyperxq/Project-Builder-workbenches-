The default page size is now 25. I changed it in one place, `PaginationQuerySchema` in `packages/contracts/src/common.ts`. Both list endpoints, clients and matters, build their query from that schema, so both pick it up.

I added a "defaults to 25 items per page" test to the clients and matters route tests. Each creates 26 rows and checks that a request without `pageSize` returns `pageSize: 25`, `total: 26` and 25 items.

`pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

The maximum is still 100, and I didn't touch the existing explicit-`pageSize` tests. I also left the web app alone, as you asked.
