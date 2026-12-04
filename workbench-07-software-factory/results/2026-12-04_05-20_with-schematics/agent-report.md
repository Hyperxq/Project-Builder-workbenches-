Parties now have an optional `notes` field. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate`.

- **Storage:** a new migration, `20261204090000_add_parties_notes.ts`, adds a nullable `notes` column. Parties that existed before come back with `notes: null`.
- **Validation:** `notes` is a trimmed string of 1–2000 characters, defined once in `packages/contracts/src/parties.ts`. An empty, whitespace-only or over-2000-character value gets a 400 in the usual error format, on both POST and PATCH.
- **API:** every party the API returns includes `notes`. POST stores a missing `notes` as `null`. PATCH accepts `notes`, and `notes: null` clears it.
- **Web:** the `Party` type in `PartiesPage.tsx` now allows an optional `notes`, so the app keeps working.
- **Tests:** the route tests cover the `null` default, trimming, the 2000-character limit and clearing. They also check that bad values on POST and PATCH change nothing. The repository test covers updating `notes`.

The existing parties routes (POST, GET and DELETE) call `db` directly and skip `requireAccess`, which AGENTS.md rules V1, V3 and V4 forbid. I added `notes` in place and did not refactor them.
