Parties now have an optional `notes` field. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, including the new route test.

- **Storage:** a new migration, `20261203190000_add_notes_to_parties.ts`, adds a nullable text `notes` column. Existing parties come back with `notes: null`.
- **Validation:** one shared rule in `packages/contracts/src/parties.ts` trims the text and requires 1 to 2000 characters. `POST /api/parties` and `PATCH /api/parties/:id` both use it. An empty, spaces-only or over-long value gets a 400 and nothing is created or changed. A missing `notes` on create is stored as `null`.
- **Clearing:** `PATCH` with `notes: null` clears the note.
- **Output:** every party the API returns now includes `notes`.
- **Test:** I added one route test in `parties.routes.test.ts`. It covers create with and without `notes`, trimming, the three 400 cases on both endpoints, setting a note and clearing it. I didn't add separate repository or service tests for the new field.

I did not touch the web app. It still compiles and its tests pass.
