`GET /api/time-entries/export?matterId=<id>` now returns the matter's time entries as a CSV file. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Format:** it follows your spec. That covers the headers, the header line, the oldest-first order and `\r\n` after every line. It also covers the quoting and doubling for commas, double quotes and line breaks.
- **Errors:** a missing or non-UUID `matterId` gives 400, and an unknown matter gives 404 with `Matter not found`. Viewers can export, like anyone else who can read time entries.
- **Other firms:** each firm only gets its own data. Another firm's matter gives the same 404.
- **No paging:** the export reads every entry of the matter, not one page.

The new query schema is in `packages/contracts/src/time-entries.ts`. The route is registered before `/:id` so `export` isn't read as an ID. The rest of the change is in the existing time-entries repository, service and routes files.

I added three route tests and one service test. They cover:
- the full CSV output and its headers
- the header-only response for an empty matter
- an export of 120 entries, which is more than one page
- the 400 and 404 cases
- the other-firm 404
- the quoting of a line break in a description

I didn't add a separate repository test for the new query. The route tests cover it.
