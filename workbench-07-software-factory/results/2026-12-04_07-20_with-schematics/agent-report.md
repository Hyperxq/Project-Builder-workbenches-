Parties now have an optional `notes` field. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Storage:** a new migration, `20261204120000_add_notes_to_parties.ts`, adds a nullable `notes` column. Parties that existed before come back with `notes: null`.
- **Contract:** `notes` is a trimmed string of 1 to 2000 characters. It is added to the `Party` response and to `UpdatePartyInput`. `PATCH` accepts `notes: null` to clear it.
- **API:**
  - Every party the API returns includes `notes`.
  - `POST` accepts it and stores `null` when it's missing.
  - An empty, blank or over-2000-character `notes` gets a 400 in the usual error format, and nothing is created or changed.
- **Tests:** I added two cases to `parties.routes.test.ts`. One covers the `null` default, trimming, `PATCH` and clearing. The other covers rejection of bad values on both `POST` and `PATCH`. It also checks that nothing changed and that exactly 2000 characters is accepted. I didn't add repository or service tests for `notes`.

I didn't touch the web app. `PartiesPage.tsx` has its own `Party` type without `notes`, and it still works.

The `POST` and `GET` handlers in `parties.routes.ts` still use the old shape that goes straight to the database from the route, which AGENTS.md rule V1 forbids. I added `notes` there instead of refactoring them.
