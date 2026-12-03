`PATCH /api/parties/:id` is in place and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate`, which the pipeline runs when the session ends, and I didn't look for a schematic to use.

- **Fields and rules:** the body takes any of `name`, `role`, `email` and `phone`, with the same rules as adding a party. At least one is required, and `phone: null` clears it. The rules are in a new `UpdatePartyInput` schema in `packages/contracts/src/parties.ts`. The matter can't be changed, because `matterId` isn't an accepted field.
- **Responses:** 200 with the updated party in the same shape as the other party endpoints. An invalid body gets 400. An unknown party, or one of another firm, gets 404 with `Party not found`. Admins and members can edit; viewers get 403. Each successful edit also writes an audit row.
- **Migration:** I added `20261203180000_add_deleted_at_to_parties.ts`, which adds a nullable `deleted_at` column to `parties`. The tenant-scoping helper the repository must use needs that column. Deleting a party still removes the row for good.
- **New files:** the new repository and service follow the same pattern as matters. The new route calls the service.
- **Existing party routes:** I left the existing list, add and delete routes alone. They still use `db` directly in the route file, which breaks the project's own rules, so a later change could move them into the service and repository.
- **Tests:** new repository and service tests, plus PATCH cases in `parties.routes.test.ts`. They cover updates, clearing the phone, the 400 cases, 404 for unknown and other-firm parties, member access and the viewer 403.

The web app needed no changes.
