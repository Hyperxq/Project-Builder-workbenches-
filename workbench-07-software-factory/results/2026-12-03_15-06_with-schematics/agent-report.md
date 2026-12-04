Deadlines are added to the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I generated the base with the `resource-slice` schematic (parent `matter`, fields `title:string,dueDate:date`) and then changed it to fit your spec. The generated output was a generic slice that didn't match the spec in several places:

- **API:**
  - `matterId` is now required and must be a UUID on the list endpoint.
  - Lists sort by `dueDate`, then creation time, earliest first.
  - Creating a deadline checks that the matter belongs to the same firm. Otherwise it answers 404 `Matter not found`.
  - `PATCH` only accepts `title` and `dueDate`, so the matter can't change.
- **Web:** `DeadlinesPage` now has a `Matter` select (first matter by default), a `Title` field, a `Due date` date input and an `Add deadline` button. Items show as `<title> - due M/D/YYYY`, paginated 10 per page, with `Could not load deadlines.` on failure. Deadlines are listed per selected matter. The matter select loads up to 100 matters, which is the API's maximum page size.
- **Tests:**
  - **API:** repository, service and route tests cover ordering, pagination, validation (including `2026-13-40` and `2026-02-30`), the roles, cross-firm access, the second delete answering 404, and audit rollback.
  - **Web:** page tests cover date formatting, pagination, switching matter, adding a deadline and the error state.

Two things you didn't ask for:
- The generated `GET /api/deadlines/:id` route is still there.
- The `deadlines.matter_id` column has no foreign key to `matters`, matching how the other resources link to their parent.
