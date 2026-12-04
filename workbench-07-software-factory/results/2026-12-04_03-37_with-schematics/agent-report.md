Time entries are added to matters, with the API under `/api/time-entries` and a `Time entries` page in the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, and `builder validate` reports no findings.

I started from the `resource-slice` schematic. Its output didn't match your spec, so I rewrote these parts by hand:
- **Validation:** `minutes` is an integer from 1 to 1440, and `description` is 1 to 500 characters after trimming.
- **List filter:** `matterId` is required on the list, so a missing or non-UUID value answers 400.
- **List order:** entries come back latest `workedOn` first, newest created first on ties.
- **Matter check:** creating an entry for a matter that isn't in the same firm answers 404 `Matter not found`.
- **PATCH:** it changes only `minutes`, `description` and `workedOn`. A body with only `matterId` is rejected with 400.
- **Not found:** an unknown or already-deleted entry answers 404 `TimeEntry not found`.
- **Page:** a `Matter` select (first matter selected by default), the `Minutes`, `Description` and `Worked on` form with an `Add time entry` button, and a paginated list. Each row reads like `Draft motion - 30 min on 3/7/2026`, and the page shows `Could not load time entries.` on failure.

I also added a migration for the `time_entries` table and an `/api/time-entries` router. Entries are soft-deleted, and each create, update and delete writes an audit row. I did not add edit or delete controls to the web page, since the brief only asked for add and list there.

There are new repository, service and route tests, plus web page tests with MSW handlers. The route tests check the roles (viewer reads, member creates and updates, only admin deletes), validation, ordering, pagination and isolation between firms.
