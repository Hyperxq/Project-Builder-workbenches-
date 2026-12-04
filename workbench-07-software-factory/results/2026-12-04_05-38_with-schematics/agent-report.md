The default page size is now 25 for every list endpoint. When a request has no `pageSize`, the response has `pageSize: 25` and up to 25 items. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

The change is one line in the shared pagination schema, `packages/contracts/src/common.ts`. The matters and clients lists both build on that schema, so both pick it up. The maximum is still 100, and an explicit `pageSize` is handled as before. The web app is untouched.

The parties list takes only a `matterId` and has no pagination, so it is unaffected.

I added a "defaults to 25 items per page" test to `matters.routes.test.ts` and `clients.routes.test.ts`. Each one creates 26 records and checks that a plain list request returns `pageSize: 25`, a total of 26 and 25 items.
