The API's default page size is now 25. A list request with no `pageSize` returns `pageSize: 25` and up to 25 items. The maximum is still 100, and an explicit `pageSize` works as before. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

The change is one line in `packages/contracts/src/common.ts`. Both paginated lists, matters and clients, share that schema, so both get the new default.

The parties list at `/api/parties` is not paginated, so the change doesn't affect it. It returns every party for a matter as a plain array.

The new test is in `apps/api/src/modules/matters/matters.routes.test.ts`. It inserts 26 matters and checks that a request with no `pageSize` returns `pageSize: 25`, 25 items and a total of 26. I only added it for matters, not clients, since both go through the same shared schema.
