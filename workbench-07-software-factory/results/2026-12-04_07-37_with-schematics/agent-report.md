The default page size is now 25 for every list endpoint. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

The default lives in one place, `PaginationQuerySchema` in `packages/contracts/src/common.ts`, and both the clients and matters lists use it. I changed `.default(20)` to `.default(25)` there. The maximum is still 100, and explicit `pageSize` values go through the same validation as before. The web app is untouched.

I added a test in `clients.routes.test.ts`. It creates 26 clients and checks that a request without `pageSize` returns `pageSize: 25` and 25 items out of a total of 26. It also checks that `pageSize=100` is accepted and `pageSize=101` returns 400.

I only added the test for clients, not matters. Matters uses the same schema, so it gets the new default without a test of its own.
