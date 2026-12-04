Parties now have an optional `notes` field. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Rules:** `notes` is a string of 1 to 2000 characters after trimming, or `null`. An empty, whitespace-only or over-long value gets a 400 in the usual error format, and nothing is created or changed.
- **Responses:** every party the API returns includes `notes`. Existing parties show `null` because the new migration adds a nullable column.
- **`POST /api/parties`:** `notes` is optional, and a missing one is stored as `null`.
- **`PATCH /api/parties/:id`:** accepts `notes`, and `notes: null` clears it.
- **Where the changes are:**
  - `packages/contracts/src/parties.ts` has the shared validation and the schema.
  - `parties.repository.ts` and `parties.routes.ts` handle reading and writing it.
  - `20261204060000_add_parties_notes.ts` is the new migration.
- **Tests:** I added route tests in `parties.routes.test.ts`. They cover:
  - a missing note defaults to `null`;
  - trimming;
  - patching and clearing;
  - the 2000-character limit;
  - invalid values leaving the data unchanged.

  I didn't add repository or service tests for `notes`.
- **Web app:** I made no web changes, and its tests still pass.
- **Schematics:** I didn't use a Project Builder schematic, because this change only adds a field to an existing resource.

I left the existing party routes as they were. `POST`, `GET` and `DELETE` in `parties.routes.ts` still query the database directly, without `requireAccess`, which breaks AGENTS.md rules V1, V3 and V4. Say if you want those moved into the service and repository.
