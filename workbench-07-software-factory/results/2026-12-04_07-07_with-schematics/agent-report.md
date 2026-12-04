The default page size is now 25. I changed it in one place, `PaginationQuerySchema` in `packages/contracts/src/common.ts`. The maximum is still 100, and an explicit `pageSize` works as before. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Matters and clients:** both use `PaginationQuerySchema`, so both pick up the new default. I only tested matters.
- **Parties:** its list endpoint takes only `matterId` and isn't paginated, so there was no page size to change there.
- **New test:** `matters.routes.test.ts` now has a test that inserts 27 matters and requests the list without `pageSize`. It expects `pageSize: 25`, `total: 27` and 25 items.

I did not run `builder validate`.
