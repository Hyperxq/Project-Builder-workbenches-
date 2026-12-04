Parties can now be edited with `PATCH /api/parties/:id`. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass (136 API tests, 13 web tests), and `builder validate` reports no findings.

**Behaviour**
- Any of `name`, `role`, `email` and `phone` can be changed, and at least one is required. `phone: null` clears the phone.
- Field rules are the same as for create, and values are trimmed. Invalid bodies get 400.
- An unknown party, or one belonging to another firm, gets 404 with `Party not found`.
- Members and admins can edit; viewers get 403.
- The response uses the same party shape as the other party endpoints, and the update writes an audit row in the same transaction, as matters do.
- `matterId` in the body is ignored, so a party's matter cannot change. A body containing only `matterId` gets 400.

**Changes**
- `packages/contracts/src/parties.ts`: the party shape and the update schema, exported from `index.ts`.
- `parties.repository.ts`, `parties.service.ts`: the update logic. The repository goes through `scoped()`.
- `parties.routes.ts`: the new PATCH route, registered with `requireAuth` and `requireAccess('parties:update')`.
- A new migration adds a nullable `deleted_at` to `parties`. The table had no such column, so `scoped()` could not be used on it. Existing DELETE still hard-deletes, which I left as it was.
- Repository, service and route tests for the new behaviour.

**Left alone**
- The existing GET, POST and DELETE party handlers still query the database directly from the routes file. They were already in the conventions baseline, so I did not move them, and the PATCH route does not follow that pattern.
- The create validation is still defined inline in the routes file, so it is not yet shared with the new contract. The rules match today, but they could drift.
