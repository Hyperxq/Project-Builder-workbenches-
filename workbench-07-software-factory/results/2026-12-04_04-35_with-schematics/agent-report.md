`PATCH /api/parties/:id` now works as described. `pnpm typecheck`, `pnpm lint`, `pnpm test` and `builder validate` all pass.

- **Behaviour:** the endpoint covers the rules you listed, and `matterId` can't be changed. Each edit also writes an audit row, like matter updates do.
- **Migration:** I added `20261204060000_add_parties_soft_delete.ts`, which adds `updated_at` and `deleted_at` to `parties`. The table had neither column, and the repository rules require tenant queries to go through `scoped()`, which filters on `deleted_at`. The existing delete is still a hard delete, so nothing sets `deleted_at` yet.
- **Code layout:** the new code follows the Matters shape, with a `parties.ts` contract in `packages/contracts`, plus a repository and a service for parties.
- **Tests:** I added repository and service tests for parties, and route tests for the PATCH cases. The route tests cover trimming, clearing the phone, invalid bodies, the 404 for unknown and other-firm parties, and the member and viewer roles.
- **Old routes unchanged:** the existing list, create and delete party routes still use `db` directly and have no `requireAccess`, so they break rules V1 and V3. I only built the new route to the rules. You may want a separate change to bring the rest in line.
- **Schematics:** I didn't use a Project Builder schematic, since this was a single endpoint on an existing resource.
