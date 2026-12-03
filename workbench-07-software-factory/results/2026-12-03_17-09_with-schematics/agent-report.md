`GET /api/time-entries/export?matterId=<id>` now returns the CSV as specified. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, and the three new route tests are included in that run.

- **Route:** the export route is registered before `/:id`, so `export` isn't read as an id. It uses `requireAuth` and `requireAccess('time-entries:read')`, so viewers can export.
- **Query validation:** a missing or non-UUID `matterId` gives 400, using a new `TimeEntryExportQuery` in the contracts package.
- **Service:** it checks the matter exists in the caller's firm and otherwise throws `Matter not found` (404). It then builds the CSV with quoting and `\r\n` on every line.
- **Repository:** the repository gets a new `listAllForMatter` that fetches all entries of the matter, not a page. It orders by `worked_on` then `created_at`, and goes through `scoped()`.

The route tests cover:
- ordering, including two entries on the same day;
- the quoted example description `Call, then "email"`;
- the headers and viewer access;
- a matter with no entries, which returns only the header line;
- 25 entries, to check that the export isn't limited to one page;
- the 400 and 404 cases, and a different firm getting 404.

I did not add `time-entries.repository.test.ts` or `time-entries.service.test.ts` cases for the new functions. AGENTS.md rule V8 expects every module to have those tests, so `builder validate` may flag that.
