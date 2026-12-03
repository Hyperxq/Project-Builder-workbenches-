Parties now have an optional `notes` field. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Storage:** a new migration, `20260101000016_add_parties_notes.ts`, adds a nullable `notes` column. Existing parties get `null`.
- **Validation:** `notes` is trimmed and must be 1 to 2000 characters. An empty, blank or too-long `notes` returns 400 in the usual error format. Nothing is created or changed in that case.
- **Create:** `POST /api/parties` accepts `notes`, and a missing one is stored as `null`.
- **Update:** `PATCH /api/parties/:id` accepts `notes`, and `notes: null` clears it.
- **Responses:** every party the API returns includes `notes`.
- **Tests:** I added tests in `parties.routes.test.ts` and `parties.repository.test.ts`. They cover the `null` default, trimming, update, clear, the 2000-character limit and rejection of bad values with no change made.
- **Web app:** I added an optional `notes` to the `Party` type in `PartiesPage.tsx` and nothing else, so it keeps working.

I didn't move the create-party schema into `packages/contracts`, although rule V7 says request shapes belong there. The create route already defines its schema locally, so I only added `notes` to it. I put the shared `notes` rule (`PartyNotes`) in contracts, and both the create route and the update schema use it.
