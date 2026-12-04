`PATCH /api/parties/:id` now works. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **Behaviour:** the field rules match adding a party. `phone: null` clears the phone, and an empty body answers 400. An unknown party or one from another firm answers 404 with `Party not found`. Members and admins can edit, and viewers get 403. The matter can't change, because `matterId` isn't an accepted field.
- **Structure:** I followed the matters layout. The input schema is in `packages/contracts/src/parties.ts`, with a repository and a service next to the existing router. The service also writes an audit row for each edit.
- **Migration:** the `parties` table had no `deleted_at` column, and the repository rule requires queries to go through `scoped()`, which filters on it. I added a migration that adds the column. Nothing sets it yet, since delete is still a hard delete.
- **Existing party routes:** I didn't touch the list, add and delete routes. They still query the database directly and have no `requireAccess`, which breaks AGENTS.md rules V1, V3 and V4. `builder validate` didn't flag them.
- **Tests:** new repository and service tests, and route tests covering a valid edit, invalid bodies, 404s, a member edit and a viewer 403.
