Time entries are in for both the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, and `builder validate` reports no findings.

I started from the existing `resource-slice` generator with `matter` as the parent, then edited its output by hand.

**API**
- **Fields:** `minutes` must be an integer from 1 to 1440. `description` is trimmed and limited to 1–500 characters. `workedOn` is a `YYYY-MM-DD` date.
- **List:**
  - `GET /api/time-entries` requires a UUID `matterId` and answers 400 without one.
  - It sorts by `workedOn` descending, then newest created first.
- **Create and update:**
  - `POST` answers 404 with `Matter not found` if the matter isn't in the firm.
  - `PATCH` can't change the matter.
  - An unknown entry answers 404 with `TimeEntry not found`.
- **Delete, roles and tenancy:** these behave as for deadlines. `DELETE` is a soft delete, so a second delete answers 404. Writes are audited.
- **Migration:** a new `time_entries` migration, plus `time_entries` added to the table reset in `test/helpers.ts`.

I also kept the `GET /api/time-entries/:id` route the generator adds, although you didn't ask for it.

**Web**
- A `Time entries` page and nav entry, modelled on the Deadlines page. It has the `Matter` select, the form, and the paginated list (10 per page, `Previous`/`Next`, `Page n of N`).
- Each list row reads like `Draft motion - 30 min on 3/7/2026`, and a failed load shows `Could not load time entries.`

**Tests**
- I added repository, service, route and page tests.
- They cover ordering, the minutes bounds, the 400 and 404 cases, roles, tenant isolation and the web page.
