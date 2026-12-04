Time entries are added to the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the `resource-slice` schematic, but its output didn't match the spec, so I changed the generated code. The schematic's output:
- didn't check that the matter exists, so a bad `matterId` would not have given 404 `Matter not found`;
- allowed any integer for `minutes` and capped descriptions at 200 characters;
- made `matterId` optional in the list and ordered it by creation time;
- let PATCH change the matter;
- reported `Time entry not found` instead of `TimeEntry not found`;
- had a web page with a free-text matter id and a `Create time entry` button.

I fixed each of these to follow the spec, using the Deadlines module as the model. The API tests (repository, service, routes) cover the minutes limits, the matter check, ordering, roles and tenant isolation. The page test checks the `Draft motion - 30 min on 3/7/2026` format, pagination, adding an entry and the error message.

Two things you might trip over:
- In the page test I add the new entry with a May 2026 date. The list is newest-first, so an earlier date would land on page 2 of the mock data.
- The migration is `20261203160002_create_time_entries.ts`, with a `time_entries` table.

I added `GET /api/time-entries/:id`, which the schematic generates and Deadlines also has; the spec doesn't list it.
