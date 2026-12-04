The default page size is now 25, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **The change:** `packages/contracts/src/common.ts` now has `.default(25)` in `PaginationQuerySchema`. The maximum stays at 100, and an explicit `pageSize` works as before. Matters and clients both use this schema, so both lists pick up the new default.
- **Tests:** I added a "defaults pageSize to 25" test to both `matters.routes.test.ts` and `clients.routes.test.ts`. Each creates 26 rows, requests the list without `pageSize`, and expects `pageSize: 25`, `total: 26` and 25 items.
- **Parties:** `GET /api/parties` is not paginated. It takes only `matterId` and returns a plain array, so this change doesn't affect it. The request said "every list endpoint", so I'm flagging that I left it as it was.
