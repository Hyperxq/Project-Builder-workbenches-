Parties now have an optional `notes` field. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **API behaviour:** Every party the API returns includes `notes`, and it is `null` for existing parties.
  - `POST /api/parties` stores a missing `notes` as `null`.
  - `PATCH /api/parties/:id` sets `notes` to a string, or clears it with `null`.
  - `notes` is trimmed before it is stored. An empty, whitespace-only or over-2000-character value returns 400 in the usual error format, and nothing is created or changed.
- **Migration:** a new `20261203000001_add_parties_notes.ts` adds a nullable `notes` text column to `parties`, with both `up` and `down`.
- **Contracts:** `packages/contracts/src/parties.ts` has a shared `PartyNotes` rule (trimmed, 1–2000 characters). It is used by `PartySchema` (as a nullable string), `UpdatePartyInput` and the create route.
- **Web app:** I only added an optional `notes` to the local `Party` type in `PartiesPage.tsx` so it keeps working. No UI for notes.
- **Tests:** the routes tests cover creating with notes, setting, trimming and clearing, and rejecting empty, whitespace-only and over-long values on both POST and PATCH. The repository test covers setting and clearing `notes`.

I did not add a service test for `notes`. `parties.routes.ts` still does its own queries for create, list and delete, which breaks rule V1 in `AGENTS.md`. That was already the case, and I left it alone and added `notes` there.
