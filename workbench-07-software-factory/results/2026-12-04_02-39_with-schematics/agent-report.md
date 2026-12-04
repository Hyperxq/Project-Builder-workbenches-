Deadlines now have a `priority` (`low`, `normal` or `high`, default `normal`) and can be sorted by it, in both the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

**API**
- **Create and update:** `POST /api/deadlines` takes an optional `priority`. `PATCH /api/deadlines/:id` can change it. Any other value answers 400, and every returned deadline includes it.
- **Sorting:** `GET /api/deadlines` takes `sort=dueDate` or `sort=priority`. With `priority`, the order is high, normal, low. Within a priority it is `dueDate`, then creation time, earliest first. Pagination applies after sorting, and any other `sort` value answers 400.
- **Database:** a new migration, `20261204080000_add_deadlines_priority.ts`, adds the column with a database check for the three values.

**Web**
- The new-deadline form has a `Priority` select, and the page has a `Sort by` select with `Due date` and `Priority`. Each deadline is shown as `<title> - due <date> - <priority> priority`.
- Changing the sort goes back to page 1.
- The MSW mock handlers now return and sort by priority.

**Contracts:** `sort` is optional in the list query schema rather than defaulting to `dueDate`. A schema default would have made it required on the repository and service inputs, which broke the existing tests. The repository treats a missing `sort` as `dueDate`.

**Tests**
- The repository tests cover the default priority, the sort order, pagination after sorting, and updating `priority`.
- The route tests cover creating and patching with valid and invalid priorities, both sort orders, and a bad `sort` value.
- The page tests cover choosing a priority, sorting by priority, and the new list text. I updated the existing page-test strings to the new list format.

I edited the deadlines module by hand instead of running the `resource-slice` schematic, since that adds new resources and this was a change to an existing one.
