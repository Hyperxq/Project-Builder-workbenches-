The default page size is now 25 for every list endpoint. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

The default lives in one place, `PaginationQuerySchema` in `packages/contracts/src/common.ts`. Both the matters and clients lists use that schema, so the one-line change (`default(20)` to `default(25)`) covers both. The maximum stays 100, and an explicit `pageSize` is handled as before.

I added a "defaults to 25 items per page" test to both route test files, `matters.routes.test.ts` and `clients.routes.test.ts`. Each creates 26 records and requests the list without `pageSize`. It expects `pageSize: 25`, `total: 26` and 25 items back.

I didn't touch the web app.
