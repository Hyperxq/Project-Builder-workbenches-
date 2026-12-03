The default page size for every list endpoint is now 25. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass (API 69 tests, web 6 tests).

- **The change:** the default is set in the shared `PaginationQuerySchema` in `packages/contracts/src/common.ts`. Clients and matters both use that schema, so both endpoints pick it up. The maximum stays at 100, and an explicit `pageSize` is unchanged.
- **Tests:** I updated the existing clients assertion that expected `pageSize: 20` to expect 25. I also added a test for each of clients and matters. Each creates 26 rows and checks that a request without `pageSize` returns `pageSize: 25` with 25 items on page 1 and the remaining item on page 2. The clients test also checks that an explicit `pageSize=30` still returns all 26.

I left `apps/web/src/mocks/handlers.ts` alone. Its clients mock falls back to 20 when no `pageSize` is sent, but the web app always sends one, so the mock never hits that fallback. Say if you want the mock aligned to 25 anyway.
