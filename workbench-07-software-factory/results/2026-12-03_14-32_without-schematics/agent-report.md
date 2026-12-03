The default page size is now 25. A request without `pageSize` returns `pageSize: 25` and up to 25 items. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Change:** I changed the default in `packages/contracts/src/common.ts` from 20 to 25, in the shared pagination schema. The maximum is still 100, and an explicit `pageSize` works as before.
- **Which lists:** Matters and clients both pick up the new default through that shared schema. The parties list has no pagination, so it isn't affected.
- **Tests:** I added a "defaults to 25 items per page" test to `matters.routes.test.ts` and to `clients.routes.test.ts`. Each creates 26 records, requests the list with no `pageSize`, and checks for `pageSize: 25`, `total: 26` and 25 items.
- **Web app:** I didn't touch it.
