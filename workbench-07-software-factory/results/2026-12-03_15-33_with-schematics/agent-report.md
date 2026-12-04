List endpoints now default to `pageSize: 25` when a request doesn't send one. The maximum is still 100, and an explicit `pageSize` works as before. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

The default is set in one place, the shared pagination schema in `packages/contracts/src/common.ts`. Both existing list endpoints, matters and clients, use that schema, so both pick up the change. Any list endpoint added later that uses the same schema will get 25 too. The web app is unchanged.

I added one test to `apps/api/src/modules/matters/matters.routes.test.ts`. It creates 26 matters and checks that a plain list request returns `pageSize: 25`, 25 items and `total: 26`. It also checks that `/api/clients` reports `pageSize: 25`. I didn't add a separate test for clients that checks the item count.

I didn't check the project-generator code in `schematics/resource-slice/` for a hardcoded 20. A grep of `render-api.ts` showed none, but I didn't read it closely.
