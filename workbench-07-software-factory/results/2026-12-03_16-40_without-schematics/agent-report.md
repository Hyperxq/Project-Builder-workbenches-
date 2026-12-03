`GET /api/time-entries/export?matterId=<id>` now returns the matter's time entries as a CSV file. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, including the new tests.

The export follows your spec: the headers, the `\r\n` on every line, the quoting of descriptions, and a header-only file for a matter with no entries. It returns all entries, not a page. The 400 and 404 cases and the firm isolation also follow the spec, and viewers can export.

- **Ordering tie-break:** entries that share a day sort by creation time. I added the entry `id` as a last tie-break so the order is always the same.
- **Spreadsheet formulas:** a description that starts with `=`, `+`, `-` or `@` is written as is, so a spreadsheet could read it as a formula. I left that alone because you specified the description should appear as written. Say so if accounting wants those neutralised.
- **Code layout:** the changes follow the Matters layout in `AGENTS.md`. The query schema `TimeEntryExportQuery` is in `packages/contracts/src/time-entries.ts`. The CSV building is in `time-entries.service.ts`, and there is a new repository function that reads all entries of a matter.
- **Tests:** I added repository, service and route tests. They cover the headers, ordering (with 30+ entries to rule out paging), quoting, the empty matter, 400, 404, firm isolation and viewer access.
