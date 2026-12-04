The default page size is now 25 for every list endpoint, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

All list endpoints share one query schema, so I changed the default in `packages/contracts/src/common.ts` from 20 to 25. The maximum of 100 is unchanged, and an explicit `pageSize` works as before. I didn't touch the web app.

I added a test in `apps/api/src/modules/clients/clients.routes.test.ts`. It creates 26 clients and checks that a request without `pageSize` returns `pageSize: 25` and 25 items. The test only covers clients, not every list endpoint.

I didn't run `builder validate`, which the pipeline runs when the session ends.
