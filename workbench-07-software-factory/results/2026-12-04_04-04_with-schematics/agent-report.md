`PATCH /api/parties/:id` now edits a party. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **Behaviour:** it changes any of `name`, `role`, `email` and `phone`, and needs at least one. `phone: null` clears the phone. The fields follow the add rules. It answers 200 with the updated party in the same shape as the other party endpoints, and the matter can't be changed.
- **Errors and access:** an invalid body answers 400. An unknown party, or one of another firm, answers 404 with `Party not found`. Members and admins can edit; viewers get 403.
- **Audit:** each edit is recorded in the audit log, as matters edits are.
- **Structure:** the route calls a new party service, which calls a new repository, following the matters pattern. The shared shapes are in `packages/contracts/src/parties.ts`.
- **Migration:** I added `20261204060000_add_parties_deleted_at.ts`. Parties had no `deleted_at` column, and the repository rules require tenant reads and writes to go through `scoped()`, which filters on it. The existing delete still removes rows outright, so nothing sets the column yet.
- **Tests:** there are new repository and service tests, and PATCH route tests covering valid edits, invalid bodies, 404s, member access and viewer 403.
- **Existing party routes:** the list, add and delete routes still have no access check, and they still query the database directly instead of going through a service. I left them alone to keep this change small, so viewers can still add and delete parties until those routes get the same treatment.
- **Web:** no web change was needed.
