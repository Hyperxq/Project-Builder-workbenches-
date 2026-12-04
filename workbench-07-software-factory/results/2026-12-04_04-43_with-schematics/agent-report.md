`GET /api/time-entries/export?matterId=<id>` now returns the matter's time entries as a CSV file. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate`, and I didn't use a Project Builder schematic.

- **Query:** I added a `TimeEntryExportQuery` schema to the contracts package. It is where the 400 for a missing or non-UUID `matterId` comes from.
- **Repository:** a new `listAllForMatter` reads every entry of the matter in one query, with no paging. It sorts by `workedOn`, then `created_at`, then id.
- **Service:** `exportTimeEntriesCsv` checks that the matter exists in the firm and throws `Matter not found` (404) if not. It then builds the CSV with `\r\n` after every line, including the last one. A description containing a comma, a double quote or a line break is wrapped in quotes, with inner quotes doubled.
- **Route:** `/export` is registered before `/:id`, so it isn't read as an entry id. It uses `time-entries:read`, so viewers can export, and it sets the two headers you specified.

I added four tests to `time-entries.routes.test.ts`. They cover:
- **Content:** the exact CSV output, ordering (including two entries on the same day) and the quoting, which includes the `Call, then "email"` example.
- **Size and empty matters:** an export of more than 100 entries, and a matter with no entries (header line only).
- **Errors and auth:** a missing or bad `matterId` (400), another firm's matter (404 with `Matter not found`) and no credentials (401).

I did not add separate repository or service tests for the new functions. The route tests exercise both.
