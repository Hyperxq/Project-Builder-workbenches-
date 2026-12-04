The default page size is now 25 for every list endpoint. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

Both the matters and clients lists take their pagination from one shared schema, `PaginationQuerySchema` in `packages/contracts/src/common.ts`. I changed `default(20)` to `default(25)` there. The maximum of 100 is untouched, and an explicit `pageSize` still works as before.

I added a route test in `matters.routes.test.ts`. It creates 26 matters, requests the list with no `pageSize`, and checks for `pageSize: 25`, 25 items and a total of 26. I did not add a matching test for clients.

I did not touch the web app, as you asked.
