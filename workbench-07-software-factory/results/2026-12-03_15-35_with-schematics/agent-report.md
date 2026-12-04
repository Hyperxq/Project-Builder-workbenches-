`PATCH /api/parties/:id` now works. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

The patch accepts any of `name`, `role`, `email` and `phone`, and needs at least one. `phone: null` clears the phone. It answers 200 with the updated party in the usual party shape. The matter can't be changed. A bad body gets 400, and an unknown party or one from another firm gets 404 `Party not found`. Members and admins can edit, and viewers get 403.

The parties code was written against the repo's rules (AGENTS.md) in only a few places. It had no service or repository, no access checks, and queried the database straight from the routes. So I rebuilt the module in the Matters shape rather than bolting the patch onto it:

- **Migration:** `20261203170000_add_parties_soft_delete.ts` adds `updated_at` and `deleted_at` to `parties`. The scoped-query helper requires `deleted_at`.
- **Delete:** deleting a party is now a soft delete, so the row stays in the table and disappears from lists.
- **Access checks:** the list and add endpoints now require read and create access. They had none before.
- **Audit:** create, update and delete each write an audit entry.
- **Logging:** I dropped the email address from the `party_created` log line.

Existing responses are unchanged, and the web app is untouched. There are new repository, service and route tests for the patch.

The new shapes are in `packages/contracts/src/parties.ts`.
