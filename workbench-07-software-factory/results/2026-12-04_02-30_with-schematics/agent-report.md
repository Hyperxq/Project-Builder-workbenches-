`GET /api/time-entries/export?matterId=<id>` now returns the matter's time entries as a CSV file. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **Output:** The response has the `text/csv; charset=utf-8` and `attachment; filename=time-entries-<matterId>.csv` headers. The first line is `workedOn,minutes,description`. Entries follow oldest `workedOn` first, then oldest created first when they share a day. Every line ends with `\r\n`, and a matter with no entries returns only the header line.
- **Escaping:** Descriptions containing a comma, double quote or line break are wrapped in quotes, with inner quotes doubled.
- **All entries:** The export reads every entry of the matter, not one page.
- **Errors and access:** A missing or non-UUID `matterId` returns 400. A matter that doesn't exist in the firm returns 404 with the message `Matter not found`. Anyone with `time-entries:read` can export, viewers included.
- **Firm isolation:** A user from another firm gets 404 for the matter.
- **Routing:** I registered the route before `/:id` so that `export` isn't treated as an entry id.
- **Where the code is:** There is a new query schema in the contracts package, a repository function that fetches all entries of a matter in order, and the CSV building in the service.
- **Tests:** I added tests at the route, service and repository levels. They cover ordering, escaping, the full (unpaginated) export, the empty matter, 400, 404, 401 and tenant isolation.

I didn't use the `resource-slice` schematic, since this adds an endpoint to an existing resource, not a new one.
