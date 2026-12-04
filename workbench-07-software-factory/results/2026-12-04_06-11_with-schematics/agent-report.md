`PATCH /api/parties/:id` now works. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, and `builder validate` reported no findings.

- **Behaviour:** It accepts any of `name`, `role`, `email` and `phone`, and needs at least one. `phone: null` clears the phone. A `matterId` in the body is ignored, so a party's matter can't change.
- **Responses:** It answers 200 with the party in the same shape as the other party endpoints. An invalid body gets 400. An unknown party, or one from another firm, gets 404 `Party not found`. Members and admins can edit, and viewers get 403.
- **Structure:** I built the PATCH the way Matters is built, with a contract in `packages/contracts/src/parties.ts`, a repository, a service and a route.
- **Audit:** Each edit also writes an audit row in the same transaction.
- **Migration:** The `parties` table had no `deleted_at` column, which the tenant-scoping helper `scoped()` needs. I added a new migration that adds it, as a nullable column.
- **Delete not changed:** The existing party delete is still a hard delete, so nothing is soft-deleted yet.
- **Old routes not changed:** The existing party routes (list, create and delete) still lack `requireAccess` and still query the database directly. I left them alone because they are outside this change.
- **Tests:** I added repository and service tests for parties and PATCH cases in the routes test. The route cases cover clearing the phone, invalid bodies, 404s, member access and viewer 403.
