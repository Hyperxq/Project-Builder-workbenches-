Deadlines now have a `priority` (`low`, `normal` or `high`, default `normal`), and the deadline list can sort by it. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I did not run `builder validate`, which the pipeline runs when the session ends.

**API**
- **Writes:** `POST /api/deadlines` takes an optional `priority`, and `PATCH /api/deadlines/:id` can change it. Every deadline in a response includes it. Any other value answers 400.
- **Sorting:** `GET /api/deadlines` takes `sort=dueDate` (the default) or `sort=priority`. Priority order is high, normal, low, then due date earliest first, then creation. Pagination applies after sorting, and any other `sort` value answers 400.
- **Migration:** a new migration `20261204110000_add_deadlines_priority.ts` adds the column with a CHECK constraint limiting it to the three values. Existing deadlines become `normal`.

**Web**
- The new-deadline form has a `Priority` select, default `normal`.
- The page has a `Sort by` select (`Due date` or `Priority`) that changes the list order.
- Each deadline reads `<title> - due <date> - <priority> priority`, for example `File reply - due 3/7/2026 - normal priority`.
- I updated the MSW mock handlers to support priority and sort, and changed the existing page test strings to the new list format.

**Tests**
- Repository, service and route tests cover the default, setting and patching priority, the sort order, pagination under sort, and the 400 cases.
- A new page test covers sorting and creating with a priority.

I hand-edited the existing Deadlines module rather than running a generator, since this extends one resource and doesn't repeat a pattern.
