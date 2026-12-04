Deadlines now have a `priority` and can be sorted by it, in both the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

**API**
- **Priority:** `low`, `normal` or `high`, defaulting to `normal`. `POST /api/deadlines` takes it as optional, `PATCH /api/deadlines/:id` can change it, and every returned deadline includes it. Any other value answers 400.
- **Migration:** a new migration adds the column with a database check for those three values. Existing rows become `normal`.
- **Sorting:** `GET /api/deadlines?matterId=<id>&sort=priority` orders high, then normal, then low. Within a priority it goes by due date, then creation, earliest first. `sort` defaults to `dueDate`, and any other value answers 400. Pagination applies after sorting.

**Web app**
- **Form:** the new-deadline form has a `Priority` select, defaulting to `normal`.
- **Sort:** the page has a `Sort by` select with `Due date` and `Priority`, defaulting to `Due date`.
- **List text:** each deadline reads `<title> - due <date> - <priority> priority`, for example `File reply - due 3/7/2026 - normal priority`.

**Tests**
- **API:** new tests in the repository, service and route test files cover the default, validation, patching, sort order, pagination after sorting, and the 400 on a bad `sort`.
- **Web:** the page test now covers the new list text and the sort select. The existing assertions were updated to the new text.
- **Mock data:** I changed the web mock data (`mocks/handlers.ts`) so deadline 2 is `high`, so the sort test has something to reorder.
