Parties now have an optional `notes` field. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **Schema:** a new migration, `20261204110000_add_parties_notes.ts`, adds a nullable `notes` column. Existing parties come back with `notes: null`.
- **Contract:** `PartySchema` includes `notes` (string or null). `PartyNotesInput` is a trimmed string of 1 to 2000 characters. `UpdatePartyInput` takes it as nullable, so `notes: null` clears it.
- **API:**
  - `POST /api/parties` accepts an optional `notes`, stored as `null` when missing. It rejects `null` there with 400, since you only asked for `null` on PATCH.
  - `PATCH /api/parties/:id` accepts `notes`, including `null`.
  - A `notes` that is empty, only spaces or over 2000 characters returns 400 in the usual error format, and nothing is created or changed.
- **Web:** I only changed the `Party` type in `PartiesPage.tsx`, adding an optional `notes`, so it keeps working.
- **Tests:** I added a routes test and a repository test. They cover storing and trimming, the `null` default, the 2000-character limit, 400s for invalid input, listing, and clearing with `null`.

I did not touch the existing parties routes, which break the repo rules in `AGENTS.md`. They use `db` directly instead of going through a service and repository, and `GET`, `POST` and `DELETE` have no `requireAccess`. I only added `notes` there, to keep this change small.
