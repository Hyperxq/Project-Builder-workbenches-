The default page size is now 25 for every list endpoint. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

The default is set in one place, `PaginationQuerySchema` in `packages/contracts/src/common.ts`, which both the matters and clients list queries use. The maximum is still 100, and the web app is untouched.

I added a test to `matters.routes.test.ts` and one to `clients.routes.test.ts`. Each creates 30 records and requests the list with no `pageSize`. It checks that the response has `pageSize: 25`, 25 items and `total: 30`.

I didn't change the `resource-slice` schematic in `schematics/`. Its generated tests only use explicit page sizes, so nothing there depended on 20.
