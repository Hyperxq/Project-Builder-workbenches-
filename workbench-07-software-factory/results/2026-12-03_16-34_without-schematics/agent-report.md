`PATCH /api/parties/:id` now edits a party, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Fields:** it accepts any of `name`, `role`, `email` and `phone`, with the same rules as when a party is added. At least one field is required, and `phone: null` clears the phone.
- **Matter:** the matter can't change. A `matterId` in the body is ignored.
- **Responses:** it returns 200 with the updated party in the same shape the other party endpoints use. An invalid body gets 400. An unknown party, or one from another firm, gets 404 with `Party not found`.
- **Permissions:** it requires `parties:update`, so members and admins can edit and viewers get 403.
- **New migration:** `parties` had no `deleted_at` column, and AGENTS.md rule V4 requires repositories to query tenant tables through `scoped()`, which filters on that column. I added `20260101000010_add_parties_deleted_at.ts`, which adds `deleted_at` and `updated_at`. Delete still removes rows outright.
- **Audit log:** each edit is recorded as an `update` of entity `party`, as matters do.
- **Contracts:** the contract schemas for parties are new, in `packages/contracts/src/parties.ts`. The edit path uses them, but the existing party routes still use their own local schemas.
- **New files:** I added `parties.repository.ts` and `parties.service.ts`, plus repository, service and route tests.

The existing party endpoints (list, add, delete) don't call `requireAccess`, so viewers can still add and delete parties. That was already the case and I left it alone.
