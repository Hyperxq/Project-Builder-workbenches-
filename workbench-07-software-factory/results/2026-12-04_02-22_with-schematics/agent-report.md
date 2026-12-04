`PATCH /api/parties/:id` now works as you described. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **Edit rules:** the endpoint takes any of `name`, `role`, `email` and `phone`, with the same limits as when adding a party. `phone: null` clears the phone. It answers 200 with the updated party.
- **Rejected bodies:** an empty body or any invalid field answers 400. A body that includes `matterId` is also rejected, so a party can't be moved to another matter.
- **Not found and access:** an unknown party, or one from another firm, answers 404 with `Party not found`. Members and admins can edit, and viewers get 403.
- **Parties module refactor:** the old parties routes queried the database directly, which breaks the repo rules in `AGENTS.md`. I split the module into repository, service and routes like Matters, and added shared contracts in `packages/contracts/src/parties.ts`.
- **New migration:** it adds `deleted_at` and `updated_at` to `parties`, because the tenant-scoping helper needs `deleted_at`. Deleting a party is now a soft delete, though the API still answers 204 as before.
- **Audit and logging:** create, update and delete now write audit rows. I also removed the party's email from the `party_created` log line.
- **Access change on existing endpoints:** list, add and delete now check access too. Before, any logged-in user could add or delete a party. Now viewers can only list.
- **Tests:** I added repository, service and route tests, including the 400, 404 and viewer-403 cases. I also added `parties` to the table reset in the test helpers.

I didn't touch the web app, and its tests still pass.
