Time entries are added to the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass (125 API tests, 13 web tests), and `builder validate` reports no findings.

I generated the slice with the `resource-slice` schematic, then changed it to match your spec.

- **API:** `/api/time-entries` has the four endpoints as specified, plus a `GET /api/time-entries/:id` that the generator added.
  - **Validation:** `minutes` is an integer from 1 to 1440, `description` is trimmed to 1–500 characters, and `workedOn` is a calendar date. `matterId` is required on the list and must be a UUID.
  - **Ordering and matter:** The list is newest `workedOn` first, then newest created first within a day. A create with a matter that isn't in the firm answers 404 `Matter not found`. A PATCH cannot move an entry to another matter.
  - **Errors and roles:** An unknown entry answers 404 `TimeEntry not found`. Roles work as for matters.
- **Web:** There is a `Time entries` nav item and page, with the `Matter` select, the form, the `Add time entry` button, the paginated list and the error text from your spec.
- **Tests:** The repository, service and route tests and the page test cover:
  - ordering and pagination;
  - the strict `minutes` checks (`0`, `1441`, `1.5`, `"30"`) and the ignored matter change;
  - roles and firm isolation;
  - the rollback of a create when the audit write fails.

**PATCH with `matterId`:** a PATCH body that contains only `matterId` answers 400, because the field is not accepted and the body counts as empty. If `matterId` comes with other fields, it is ignored and the other fields are applied.

I couldn't check the page in a browser, only through the MSW-mocked page tests.
