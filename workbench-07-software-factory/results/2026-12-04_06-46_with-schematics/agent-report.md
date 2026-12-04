`GET /api/time-entries/export?matterId=<id>` now returns the CSV as you specified. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **Route:** it sits ahead of `/:id` so `export` isn't read as an id. It uses `requireAuth` and `requireAccess('time-entries:read')`, so viewers can export.
- **Query:** I added a `TimeEntryExportQuery` contract that requires `matterId` to be a UUID, so a missing or malformed one gives 400.
- **Service:** `exportTimeEntriesCsv` first looks up the matter in the caller's firm and throws "Matter not found" (404) if it isn't there. It then builds the CSV, quoting descriptions that contain a comma, quote or line break and doubling inner quotes.
- **Repository:** `listAllForMatter` returns every entry for the matter in one query, not a page. It goes through `scoped()` and orders by `workedOn`, then creation time, oldest first.

The new route tests (added to `time-entries.routes.test.ts`) cover:
- headers and exact CSV text, including the quoting and the same-day ordering;
- a header-only response for a matter with no entries;
- 60 entries all exported;
- 400 on a missing or bad `matterId`;
- 404 when another firm asks for the matter;
- 401 without credentials.

The tests are all route-level. I didn't add separate repository or service tests for the new functions, although AGENTS.md rule V8 asks for tests at each layer.

I wrote this by hand because the only generator registered in `project-builder.json` adds whole new resources, which doesn't fit a single endpoint.
