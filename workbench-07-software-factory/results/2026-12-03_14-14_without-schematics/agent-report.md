Time entries are in place across the contract, database, API and web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass: 200 API tests (up from 171) and 18 web tests (up from 14).

**API (`/api/time-entries`)**
- **Contract:** `packages/contracts/src/timeEntries.ts` holds the schemas. `minutes` must be an integer from 1 to 1440, `description` is 1 to 500 characters after trimming, and `workedOn` is a `YYYY-MM-DD` date.
- **Migration:** `20260101000013_create_time_entries.ts` creates the table. It also has a check constraint on `minutes`, so the database rejects out-of-range values even if the API check is bypassed.
- **Behaviour:** the list is ordered by `workedOn` descending, then by creation time descending. Create returns 404 `Matter not found` for a matter outside the firm. Update ignores any attempt to move the matter. Delete is a soft delete, and deleting again returns 404 `TimeEntry not found`.
- **Roles and tenancy:** roles follow the matters pattern, and all reads and writes go through `scoped()`.
- **Audit:** create, update and delete are written to the audit log, as for deadlines.
- **Tests:** repository, service and route tests, following the deadlines suite. `resetDb` now truncates `time_entries`.

**Web**
- A `Time entries` nav entry opens the page with the heading, the `Matter` select (first matter by default), the `Minutes`, `Description` and `Worked on` fields, and the `Add time entry` button.
- The list shows `<description> - <minutes> min on <m/d/yyyy>`, 10 per page with Previous, Next and `Page n of total`. A failed load shows `Could not load time entries.`
- The MSW handlers and a page test cover the default matter, paging, switching matters, the error state and adding an entry.

The API and web code follow the existing AGENTS.md layering, and no existing migrations were changed. I did not commit, as instructed.
