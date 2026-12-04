Deadlines now have a `priority` of `low`, `normal` or `high` (default `normal`), and the list can be sorted by it. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

**API**
- **Priority:** `POST /api/deadlines` takes an optional `priority`, and `PATCH /api/deadlines/:id` can change it. Every deadline returned includes it, and any other value gets a 400.
- **Sort:** `GET /api/deadlines` takes `sort=dueDate` (the default) or `sort=priority`, and any other value gets a 400. With `priority` the order is high, normal, low. Within a priority it is earliest due date first, then earliest created. Pagination applies after sorting.
- **Migration:** a new migration adds a `priority` column to `deadlines`. Existing rows become `normal`, and a check constraint limits the column to the three values.

**Web**
- **Form:** the new-deadline form has a `Priority` select (default `normal`).
- **Sort:** the page has a `Sort by` select with `Due date` and `Priority`. Changing it resets the list to page 1.
- **List:** each deadline reads `<title> - due <date> - <priority> priority`.

**Tests**
- **API:** I added repository, service and route tests covering the default, the sort order, pagination under the priority sort, and the 400 cases.
- **Web:** I added a page test that adds a high-priority deadline and sorts by priority. I also changed the existing page tests to expect the new text format.

I also updated the MSW mock handlers so they return `priority` and support the priority sort.

I haven't run the migration against a real development database. The API tests did apply it to their separate test database.
