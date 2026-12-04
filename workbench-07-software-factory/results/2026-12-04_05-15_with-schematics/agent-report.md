I added `GET /api/time-entries/export?matterId=<id>`. It returns the CSV as specified. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **Contract:** `TimeEntryExportQuery` in `packages/contracts/src/time-entries.ts` requires `matterId` to be a UUID, so a missing or malformed id answers 400.
- **Repository:** `listAllForMatter` returns every entry of the matter, not a page, oldest `workedOn` first. Ties go to the one created first. It goes through `scoped()`, so each firm only sees its own data.
- **Service:** `exportTimeEntriesCsv` throws `Matter not found` (404) if the matter isn't in the firm. It builds the CSV with `\r\n` after every line, including the last. Descriptions with a comma, a double quote or a line break are quoted, with inner quotes doubled.
- **Route:** the route sits before `/:id` so `export` isn't read as an id. It uses `requireAuth` and `requireAccess('time-entries:read')`, so viewers can export. It sets the `Content-Type` and `Content-Disposition` headers you specified.
- **Tests:** I added repository, service and route tests for these cases:
  - ordering
  - escaping, including your `Call, then "email"` example
  - an empty matter (header only)
  - 12 entries all exported
  - 400 for a missing or non-UUID `matterId`
  - 404 for an unknown matter and for another firm's matter
  - 401 without credentials
  - viewer access

I made no web changes.
