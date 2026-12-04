Parties now have an optional `notes` field. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Storage:** a new migration, `20261203190000_add_parties_notes.ts`, adds a nullable `notes` column. Existing parties get `null`.
- **API:** every party the API returns includes `notes`. `POST /api/parties` accepts an optional `notes` and stores a missing one as `null`. `PATCH /api/parties/:id` accepts `notes`, and `notes: null` clears it.
- **Validation:** notes are trimmed and must be 1 to 2000 characters, otherwise the API answers 400 in the usual error format and changes nothing.
- **Contract:** `packages/contracts/src/parties.ts` has `notes` on the party schema and on the update input. It also exports a shared `NotesInput` schema, which the POST route in `parties.routes.ts` uses.
- **Web:** I only widened the local `Party` type in `PartiesPage.tsx` so it accepts the new field. There is no UI for notes.
- **Tests:** the routes test covers setting, trimming and clearing notes, plus the empty, spaces-only and over-2000 cases on both POST and PATCH. The repository test covers setting and clearing.

I left the existing parties routes as they were. `parties.routes.ts` still uses knex directly and lacks `requireAccess` on most routes, which AGENTS.md forbids (V1, V3).
