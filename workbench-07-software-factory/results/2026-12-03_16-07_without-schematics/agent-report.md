Time entries are now in place across the API and the web app, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't open the page in a browser; the web side is covered only by the MSW-backed page tests.

**API** (`/api/time-entries`)
- GET, POST, PATCH and DELETE follow the Deadlines module (contract, migration, repository, service and routes). Roles and per-firm isolation work the same way.
- The list is ordered by `workedOn` descending, then by creation time descending, so a same-day tie shows the latest-created entry first.
- Validation matches your rules: `minutes` is an integer from 1 to 1440, `description` is 1 to 500 characters after trimming, and `workedOn` is a real calendar date written `YYYY-MM-DD`.
- A missing or non-UUID `matterId` on the list gives 400, and an unknown matter on create gives 404 with `Matter not found`.
- A PATCH that includes `matterId` ignores it, as the Deadlines PATCH does.
- The new migration is `20260801000001_create_time_entries.ts`. Create, update and delete are recorded in the audit log.
- I added repository, service and route tests, and added the new table to `resetDb`.

**Web**
- There is a `Time entries` nav entry and page, with the `Matter` select, the form and the paginated list, written as specified.
- I added MSW handlers and a `TimeEntriesPage.test.tsx` covering listing, paging, adding and the load-error message.
