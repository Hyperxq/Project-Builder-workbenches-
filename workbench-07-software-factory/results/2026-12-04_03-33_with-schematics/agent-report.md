`PATCH /api/parties/:id` now works as you described. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **Rules:** a new `UpdatePartyInput` contract in `packages/contracts/src/parties.ts` checks the fields. `name`, `role`, `email` and `phone` follow the add rules, `phone: null` clears the phone, and an empty body is a 400.
- **Matter:** `matterId` isn't in the schema, so a party's matter can't change.
- **Access:** the route uses `requireAccess('parties:update')`, so members and admins can edit and viewers get 403.
- **Errors:** an unknown party, or one from another firm, answers 404 `Party not found`.
- **Structure:** I added a repository and a service for parties (the module only had routes before), and each edit writes an audit row like the matters module does.
- **Migration:** the `parties` table had no `deleted_at` column, which the tenant-scoping helper `scoped()` needs. I added it in a new migration, `20261204050000_add_parties_deleted_at`. Delete still removes rows for good, so nothing else changes.
- **Tests:** there are new repository, service and route tests. The route tests cover the roles, invalid bodies, unknown parties and other-firm parties.

The existing party endpoints (list, add, delete) still use `db` directly in the routes file and don't check access by role. I left them alone.
