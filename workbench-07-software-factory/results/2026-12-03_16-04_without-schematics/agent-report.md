`PATCH /api/parties/:id` now works, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Validation:** the fields follow the add-party rules, and a body with none of them is rejected with 400. `phone: null` clears the phone. If the body includes `matterId`, it is ignored, so a party's matter can't change.
- **Responses:** it returns 200 with the updated party in the same shape as the other party endpoints. A party that doesn't exist, or belongs to another firm, gets 404 `Party not found`. Members and admins can edit; viewers get 403.
- **Migration:** the `parties` table had no `deleted_at` column, which the project's tenant-scoping helper (`scoped()`) requires. I added a migration, `20260501000001_add_parties_deleted_at.ts`, that adds it as nullable. Nothing sets it yet, because the existing party delete is still a hard delete.
- **Audit:** each edit writes an audit row, as matter updates do.
- **Layout:** the new code follows the Matters layout. There are party contracts in `packages/contracts/src/parties.ts` and a new repository and service in `modules/parties/`.
- **Tests:** there are new repository and service tests, and route tests covering the cases above.

I left the existing list, add and delete routes alone. They still query the database directly in the route file and have no `requireAccess` check, which goes against the project rules. I didn't change them because the task was only about editing.
