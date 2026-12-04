Parties now have an optional `notes` field, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate`.

- **Storage:** a new migration, `20261204090000_add_parties_notes.ts`, adds a nullable `notes` text column. Parties that existed before get `null`.
- **Validation:** `notes` is a string trimmed to 1–2000 characters, or `null`. An empty, whitespace-only or over-long value gets a 400 and nothing is created or changed.
- **API:** every party the API returns includes `notes`. `POST /api/parties` accepts an optional `notes` and stores `null` when it's missing. `PATCH /api/parties/:id` accepts `notes`, and `notes: null` clears it.
- **Tests:** I added route tests in `parties.routes.test.ts`. They cover the `null` default, trimming, update, clearing, and the three invalid cases for both POST and PATCH. The invalid cases also check that nothing was created or changed.

I added a `CreatePartyInput` schema to `packages/contracts/src/parties.ts` and made the POST route use it instead of its own local copy, which matches rule V7. I changed nothing in the web app.

The party route file already breaks some AGENTS.md rules. It queries the database directly and skips `requireAccess` on most routes. I left that alone.
