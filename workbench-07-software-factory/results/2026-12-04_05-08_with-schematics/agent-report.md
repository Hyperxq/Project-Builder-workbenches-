`PATCH /api/parties/:id` now works. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate`, so I can't say whether it reports any findings.

- **Behaviour:** the body accepts `name`, `role`, `email` and `phone`, with the same rules as adding a party. `phone: null` clears the phone. An empty body, an unknown field (including `matterId`) or an invalid value answers 400. It answers 200 with the updated party in the usual shape.
- **Access and errors:** the route uses `requireAuth` and `requireAccess('parties:update')`, so members and admins can edit and viewers get 403. An unknown party, or one from another firm, answers 404 with `Party not found`.
- **Structure:** the update has its own contract (`packages/contracts/src/parties.ts`), repository and service, and the route calls the service. The older party routes still talk to the database directly. I left those as they were.
- **Repository deviation (rule V4):** the new repository doesn't use `scoped()`. The `parties` table has no `deleted_at` column, so `scoped()` would fail on it. The query filters by `tenant_id` explicitly instead, and a comment in the file says why. Making parties soft-deletable would need a migration, which I didn't add.
- **No audit rows:** the party update doesn't write audit rows, unlike matters. Say if you want them.
- **Tests:** route tests cover updating, clearing the phone, invalid bodies, 404s, member access and viewer 403. I also added repository and service tests for the update, since the project rules ask for tests at each layer.
- **Web app:** I didn't touch it.
