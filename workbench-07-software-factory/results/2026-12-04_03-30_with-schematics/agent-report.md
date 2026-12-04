The default page size is now 25, set in the shared pagination schema in `packages/contracts/src/common.ts`. A request without `pageSize` gets `pageSize: 25` and up to 25 items. The maximum is still 100 and explicit sizes work as before. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Endpoints:** both paginated lists, clients and matters, use that schema, so both pick up the new default. The parties list isn't paginated: it returns all parties for a matter, so it is unchanged.
- **Tests:** I added a "defaults to 25 items per page" test to both the clients and matters route tests. Each one creates 26 records and checks that the first page returns 25 items with `pageSize: 25` and `total: 26`.
- **Web app:** I left it alone, as you asked.
