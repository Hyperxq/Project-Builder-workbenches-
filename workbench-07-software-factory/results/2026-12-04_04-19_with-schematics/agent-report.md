Deadlines now have a `priority` and can be sorted by it, in the API and in the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

I wrote this by hand rather than running a schematic. It changes an existing resource, so no generator fit.

**API**
- A new migration adds a `priority` column that defaults to `normal`, with a database check that only allows `low`, `normal` and `high`.
- `POST /api/deadlines` takes an optional `priority` and `PATCH /api/deadlines/:id` can change it. Any other value answers 400.
- Every deadline the API returns includes `priority`.
- `GET /api/deadlines?matterId=<id>&sort=priority` orders `high`, then `normal`, then `low`. Within a priority it orders by `dueDate`, then creation. Pagination applies after sorting.
- `sort=dueDate` or no `sort` keeps the current order. Any other `sort` value answers 400.
- In the shared contract, `sort` and the create-time `priority` are optional with no schema default. The default comes from the database, and an omitted `sort` is treated as `dueDate`. This keeps the existing service and repository test calls compiling.

**Web**
- The new-deadline form has a `Priority` select (`low`, `normal`, `high`, default `normal`).
- The page has a `Sort by` select (`Due date` or `Priority`, default `Due date`). Changing it resets the list to page 1.
- Each deadline reads `<title> - due <date> - <priority> priority`.
- The MSW mock handlers return and sort by priority too.

**Tests**
- Repository tests cover the default priority, updating it, and the sort order with pagination.
- Route tests cover create, patch and sort, plus the 400 cases.
- The web tests cover sorting by priority and creating a `high` deadline, and the existing expected strings now include the priority text.
