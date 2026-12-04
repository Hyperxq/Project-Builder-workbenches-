Deadlines now have a `low`/`normal`/`high` priority, and the list can be sorted by it. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

**API**
- A new migration adds a `priority` column (default `normal`, limited to the three values).
- `POST` takes an optional `priority`, `PATCH` can change it, and every returned deadline includes it. Any other value answers 400.
- `GET /api/deadlines?matterId=<id>&sort=priority` orders high, then normal, then low. Within a priority it goes by due date, then creation order. Pagination applies after the sort. `sort=dueDate`, or no `sort`, keeps the current order. Any other `sort` answers 400.

**Web**
- The new-deadline form has a `Priority` select (default `normal`) and the page has a `Sort by` select (`Due date` or `Priority`).
- Each deadline shows as `<title> - due <date> - <priority> priority`.
- I updated the MSW handlers for priority and sorting.

**Tests**
- I added repository and route tests for the priority default, patching, sorting, paging and the 400 cases.
- I added page tests for adding a high-priority deadline and for sorting by priority.
- I updated the existing page tests to the new list text and the route test's expected field list.

In the contract schema, `priority` on create and `sort` on the list query are optional rather than defaulted in the schema. The defaults are applied in the database and the repository. That kept the existing tests that call the repository and service without those fields compiling.

The MSW mock's deadline list persists between page tests, so the sort test checks that the first item is high priority and that "Deadline 12" is present. It doesn't check an exact first item.
