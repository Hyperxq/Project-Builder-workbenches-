`GET /api/time-entries/export?matterId=<id>` now returns the matter's time entries as a CSV file in the format you described. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **Route:** it sits in `time-entries.routes.ts` ahead of `/:id` so `export` isn't read as an id. It uses `time-entries:read`, so viewers can export.
- **Query:** `matterId` is validated with a new `TimeEntryExportQuery` in the contracts package. A missing or non-UUID value gives 400.
- **Matter check:** a matter that isn't in the caller's firm gives 404 `Matter not found`, which also keeps each firm to its own data.
- **Rows:** the repository loads all entries for the matter, not a page. They are ordered by `workedOn`, then `created_at`.
- **CSV building:** the service writes the header and quoting. Every line, including the last, ends with `\r\n`.

I added two tests to `time-entries.routes.test.ts`. The first checks both headers, the header-only case for an empty matter, the comma/quote escaping, the ordering, a matter with 28 entries, and viewer access. The second checks the 400 and 404 cases and that another firm's admin gets 404.

I didn't add separate repository or service tests for the new functions; the route tests cover them.
