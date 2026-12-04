Parties now have an optional `notes` field. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate`, which the pipeline runs when the session ends.

- **Storage:** a new migration, `20261207000000_add_notes_to_parties.ts`, adds a nullable `notes` column. Parties that existed before come back with `notes: null`.
- **Validation:** `notes` is trimmed and must be 1 to 2000 characters. The rule is a shared `PartyNotes` schema in `packages/contracts/src/parties.ts`, used by both create and update.
- **API:**
  - Every party the API returns now includes `notes`.
  - `POST` stores a missing `notes` as `null`.
  - `PATCH` accepts `notes`, and `notes: null` clears it.
  - An empty, spaces-only or over-2000-character `notes` answers 400 in the usual error format, and nothing is created or changed.
- **Tests:**
  - Route tests cover:
    - the `null` default;
    - trimming;
    - the three invalid values on `POST` and `PATCH`, and that nothing is created;
    - a 2000-character note;
    - clearing with `null`.
  - A repository test covers setting and clearing `notes`.
- **Web app:** I only added an optional `notes` to the `Party` type in `PartiesPage.tsx`. The page doesn't use it yet.

The create route (`POST /api/parties`) still queries the database directly instead of going through a service and repository, which breaks the layering rules in `AGENTS.md`. I left that alone and only added `notes` to it.
