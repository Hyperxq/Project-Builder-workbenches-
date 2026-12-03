`GET /api/time-entries/export?matterId=<id>` now returns the CSV as specified. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass.

- **Behaviour:** the route follows the other time-entry routes (`requireAuth`, then `requireAccess('time-entries:read')`), so viewers can export. It returns 400 for a missing or non-UUID `matterId`. It returns 404 `Matter not found` for a matter that doesn't exist in the caller's firm, which includes another firm's matter.
- **Code:** the repository has a new query that reads all entries of the matter, not a page. The CSV is built in the service, and the new `TimeEntryExportQuery` schema is in the contracts package.
- **Tests:** I added tests at the repository, service and route level.
  - Ordering, including two entries on the same day.
  - Quoting of commas, double quotes and line breaks.
  - The `\r\n` line endings.
  - The header-only case for an empty matter.
  - A 30-entry export, which is more than one page.
  - The 400, 401 and 404 cases.
  - Cross-firm isolation.

I did not guard against spreadsheet formula injection. A description starting with `=` or `+` is written as-is, as your spec says. Excel will treat it as a formula when accounting opens the file. Say if you want those values prefixed with an apostrophe or similar.
