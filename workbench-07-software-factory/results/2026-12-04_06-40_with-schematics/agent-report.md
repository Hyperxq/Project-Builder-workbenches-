`PATCH /api/parties/:id` now works. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **Behaviour:**
  - The body is checked against a new `UpdatePartyInput` contract in `packages/contracts/src/parties.ts`. It needs at least one of `name`, `role`, `email` and `phone`, and the fields follow the add rules. `phone: null` clears the phone.
  - A body that includes `matterId`, or any other unknown field, answers 400, so a party can't move to another matter.
  - An unknown party or one from another firm answers 404 with `Party not found`.
  - A successful update returns 200 with the updated party in the usual shape. Each update also writes an audit row, as matters do.
  - The route requires `parties:update`, so members and admins can edit and viewers get 403.
- **Structure:** I built this the way `AGENTS.md` asks, with a repository, a service and the route calling the service. The existing party routes still query the database directly and have no access check. I left them alone.
- **Migration:** The `parties` table had no `deleted_at` column, which the tenant-scoped query helper needs. I added a migration (`20261204080000_add_deleted_at_to_parties.ts`) that adds it as a nullable column. Nothing sets it yet, because deleting a party is still a hard delete.
- **Tests:** I added repository, service and route tests. They cover partial updates, clearing the phone, trimming, invalid bodies, the member and viewer roles, other firms, unknown ids and the audit row.

I made no web changes.
