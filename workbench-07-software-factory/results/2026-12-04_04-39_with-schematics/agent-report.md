Time entries are added to the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass (137 API tests, 16 web tests), and `builder validate` reports no findings.

I generated the base with the `resource-slice` schematic (parent `matter`) and then changed the output to match your spec. I copied the Deadlines web files and tests as a starting point.

**What was wrong in the generated code and what I changed**
- **Validation:** `minutes` is an integer from 1 to 1440, `description` is 1–500 characters after trimming, and `workedOn` is a calendar date.
- **List:** `matterId` is required and must be a UUID, otherwise 400. Entries are ordered by `workedOn` descending, then by creation time descending.
- **Create:** a `matterId` that isn't a matter of the same firm answers 404 `Matter not found`.
- **Update:** the matter can't be changed. A body with only `matterId` is rejected because at least one editable field is required.
- **Errors:** unknown entries answer 404 `TimeEntry not found`.
- **Web page:** it has the `Matter` select, the `Minutes`, `Description` and `Worked on` (date) fields, and the `Add time entry` button. Each entry is shown as `Draft motion - 30 min on 3/7/2026`. Pagination is 10 per page, and the error text is `Could not load time entries.`
- **Nav:** the `Time entries` entry is in the navigation.

**Tests**
The repository, service and route tests cover the matter check, ordering, minutes bounds, the matter being fixed on update, roles, tenant isolation and a second delete returning 404. The web test covers the list, pagination, switching matter, adding an entry and the load error.

I also left in the schematic's `GET /api/time-entries/:id` route, which you didn't ask for.
