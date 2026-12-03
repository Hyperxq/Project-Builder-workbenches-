Deadlines now have a `priority` of `low`, `normal` or `high`, defaulting to `normal`, and the list can be sorted by it. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

**API**
- **Create and update:** `POST /api/deadlines` takes an optional `priority`. `PATCH /api/deadlines/:id` can change it. Any other value answers 400.
- **Response:** every deadline returned includes `priority`.
- **Sort:** `GET /api/deadlines` takes `sort=dueDate` (the default) or `sort=priority`, and any other value answers 400.
- **Order:** with `priority`, `high` comes first, then `normal`, then `low`. Within a priority the order is due date, then creation time. Pagination applies after sorting.
- **Database:** a new migration adds a `priority` column to `deadlines`. It defaults to `normal` and is limited to the three allowed values. I didn't touch the existing migrations.

**Web app**
- **New-deadline form:** it has a `Priority` select, defaulting to `normal`.
- **Sort control:** the page has a `Sort by` select with `Due date` and `Priority`. Changing it goes back to page 1.
- **List items:** each shows as `<title> - due <date> - <priority> priority`.

**Tests**
- **API:** I added repository and route tests for the default, the sort order, pagination under `sort=priority` and the 400 cases.
- **Web:** I added a page test for sorting and for creating with a priority. I also updated the existing page tests and the mock handlers for the new text and field.

I didn't add a service test for the new sort. The service change is only passing `sort` through, and the repository and route tests cover it.
