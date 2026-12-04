The default page size is now 25 for every list endpoint. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

The change is one line in `packages/contracts/src/common.ts`: the `pageSize` default in `PaginationQuerySchema` went from 20 to 25. Both the clients and matters list queries are built on that schema, so both pick it up. The maximum stays 100, and an explicit `pageSize` is handled as before. I didn't touch the web app.

I added a test in `apps/api/src/modules/clients/clients.routes.test.ts`. It inserts 30 clients and requests the list without `pageSize`. It checks that the response has `pageSize: 25`, 25 items and a total of 30. I didn't add a matching test for matters.

I didn't run `builder validate`, which the pipeline will run when the session ends.
