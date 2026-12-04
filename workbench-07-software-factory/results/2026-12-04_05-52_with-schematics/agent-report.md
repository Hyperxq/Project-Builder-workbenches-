Parties now have an optional `notes` field, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Stored value:** A new migration adds a nullable `notes` column. Existing parties read back as `null`.
- **API responses:** Every party the API returns includes `notes`. That covers the list, create and update responses.
- **Create:** `POST /api/parties` accepts an optional `notes`, trimmed, with 1 to 2000 characters. A missing `notes` is stored as `null`.
- **Update:** `PATCH /api/parties/:id` accepts `notes`, and `notes: null` clears it.
- **Bad input:** An empty, blank or over-2000-character `notes` answers 400 in the usual error format, and nothing is created or changed.
- **Shared rule:** The rule for `notes` is defined once in the contracts package and used by both create and update.
- **Web app:** I only widened the `Party` type in `PartiesPage.tsx` to include `notes`, so it keeps working. The web mock handlers have no party handlers, so I left them alone.
- **Tests:** The new route tests cover these cases:
  - the `null` default;
  - trimming;
  - listing;
  - patching and clearing;
  - rejection of bad values on both POST and PATCH, with nothing changed;
  - the 2000-character limit as accepted.

  A repository test covers setting and clearing `notes`.

I didn't run `builder validate` myself, so I can't say what it will report. `parties.routes.ts` already used `db` directly and skipped `requireAccess` on some routes, which AGENTS.md rules V1, V3 and V4 forbid. I added `notes` there as it stood and didn't restructure the file.
