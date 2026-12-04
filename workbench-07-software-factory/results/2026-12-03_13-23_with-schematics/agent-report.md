Matters now have `closedAt`, and `POST /api/matters/:id/close` closes them as specified. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings. The API suite went from 136 to 155 tests; the web suite is unchanged at 13.

What changed:

- **Migration** `20261203170000_add_closed_at_to_matters.ts` adds a nullable `closed_at` column. The existing migrations are untouched.
- **Contract:** `MatterSchema` has `closedAt` (ISO datetime or `null`).
- **Close endpoint:** requires `matters:update`, so viewers get 403. It locks the row inside a transaction, so two concurrent closes cannot both succeed. It answers 404 for unknown or deleted matters and for matters of another firm. It answers 409 with the exact error body when the matter is already closed, and in that case nothing changes. A successful close writes an audit row with action `update`, the same as other matter changes.
- **PATCH:** still accepts `status`. Moving a matter to `closed` sets `closedAt` too, so the timestamp is never missing for a closed matter. Moving it back to `open` clears it. A PATCH that sets `closed` on an already closed matter keeps the original timestamp.
- **Web:** the MSW handlers return `closedAt: null`, because the web client parses matters with the contract schema and would otherwise fail. The web app needs no other change.

Decision for you: matters closed before this change have `closedAt: null`, because the migration does not backfill them. The alternative is to set `closed_at = updated_at` for existing closed matters. That is a guess, since `updated_at` also changes on other edits, so I left it out. Say if you want the backfill.

I also started the local Postgres so the API tests could run. The database was already up on TCP port 5432; only the socket check failed.
