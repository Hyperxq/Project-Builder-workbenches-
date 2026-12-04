Deadlines now have a `priority` (`low`, `normal` or `high`, default `normal`), and the list can be sorted by it. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate` myself.

**API**
- **Create and update:** `POST /api/deadlines` takes an optional `priority`, and `PATCH /api/deadlines/:id` can change it. Any other value answers 400.
- **Responses:** every deadline the API returns includes `priority`.
- **Sorting:** `GET /api/deadlines?matterId=<id>` takes `sort=dueDate` (the default) or `sort=priority`. With `priority`, the order is `high`, `normal`, `low`, then earliest `dueDate`, then earliest creation. Pagination applies after sorting, and any other `sort` value answers 400.
- **Database:** a new migration adds the `priority` column. It defaults to `normal` and has a check constraint limiting it to the three values.

**Web app**
- The new-deadline form has a `Priority` select (default `normal`).
- The page has a `Sort by` select with `Due date` and `Priority` (default `Due date`).
- Each deadline reads `<title> - due <date> - <priority> priority`.
- The shared MSW mock handlers now return `priority` and support `sort=priority`.

**Tests**
- I added repository, service and route tests for the default, create, patch, invalid values, sort order, ties and pagination after sorting. I added web tests for creating a high-priority deadline and for sorting by priority.
- I updated the existing web tests to expect the new `... - normal priority` text.

The repository and service `create` functions accept `priority` as optional. This keeps the existing tests that create deadlines without it compiling.
