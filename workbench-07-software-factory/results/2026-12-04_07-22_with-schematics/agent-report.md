Deadlines now have a `priority` (`low`, `normal` or `high`, default `normal`) and can be sorted by it. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass (195 API tests, 23 web tests), and `builder validate` reports no findings.

- **Priority on the API:** `POST /api/deadlines` takes an optional `priority`, and `PATCH /api/deadlines/:id` can change it. Every deadline returned includes it. Any other value answers 400.
- **Sorting:** `GET /api/deadlines` takes `sort=dueDate` (the default) or `sort=priority`. With `priority` the order is high, normal, low, then due date earliest first, then creation. Pagination applies after sorting. Any other `sort` value answers 400.
- **Migration:** `20261204130000_add_priority_to_deadlines.ts` is new. It adds the column with a database check on the three values.
- **Web app:** the form has a `Priority` select (default `normal`) and the page has a `Sort by` select (`Due date` or `Priority`, default `Due date`). Each deadline reads like `File reply - due 3/7/2026 - normal priority`.
- **Tests:** I added repository and route tests for the default, update, invalid values, ordering and pagination after sorting. I also added a page test for the Sort by and Priority selects, and updated the existing page tests and MSW handlers for the new text.

I edited the existing code by hand rather than running a schematic, since this changes an existing resource and doesn't add a new one.

In the shared contracts, `priority` on create and `sort` on the list query are optional, and the defaults are applied in the repository. I did this because the stricter typing forced every existing caller and test to pass them.
