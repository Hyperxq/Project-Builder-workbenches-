The default page size is now 25 for every list endpoint. I changed it in one place, the shared `PaginationQuerySchema` in `packages/contracts/src/common.ts`. Both existing list endpoints (matters and clients) build on it. The maximum stays 100, and an explicit `pageSize` is parsed as before. A request without `pageSize` now gets `pageSize: 25` and up to 25 items.

I added a test in `apps/api/src/modules/clients/clients.routes.test.ts`. It creates 26 clients and checks that a plain `GET /api/clients` returns `pageSize: 25`, `total: 26` and 25 items. I didn't add the same test for matters.

`pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I did not change the web app.
