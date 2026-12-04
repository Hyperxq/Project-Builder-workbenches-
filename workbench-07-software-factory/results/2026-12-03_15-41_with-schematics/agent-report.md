`GET /api/time-entries/export?matterId=<id>` now returns the CSV as you specified, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Format:** the header comes first and the entries follow, oldest `workedOn` first, with ties broken by creation time. Every line, including the last, ends in `\r\n`. Descriptions containing a comma, double quote or line break are quoted, with inner quotes doubled.
- **Scope:** it returns all of the matter's entries in one response, not a page. A matter with no entries gets just the header line.
- **Errors:** a missing or non-UUID `matterId` gets 400. A matter that doesn't exist, or belongs to another firm, gets 404 with `Matter not found`.
- **Access:** it uses the same `time-entries:read` check as the other read routes, so viewers can export.
- **Code:** the query schema is in `packages/contracts/src/time-entries.ts`. The route is registered before `/:id` so `export` isn't read as an id. The CSV building is in the service, and the repository has a new query that returns all entries.
- **Tests:** I added route, service and repository tests. They cover CSV output, quoting, ordering, the empty matter, the 400 and 404 cases, another firm's matter, viewer access and an export of 120 entries (more than one page).

Not covered: a description with a bare `\r` is quoted by the code, but no test checks that case.
