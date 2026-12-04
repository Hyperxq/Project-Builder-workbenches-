Deadlines now have a `priority` and can be sorted by it, in both the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reported no findings. The API tests cover the new behaviour. I didn't look at the page in a browser.

**API**
- `priority` is `low`, `normal` or `high`, defaults to `normal`, and every returned deadline includes it.
- It is optional on `POST /api/deadlines` and can be changed with `PATCH /api/deadlines/:id`. Any other value answers 400.
- `GET /api/deadlines?matterId=<id>` accepts `sort=dueDate` (the default) or `sort=priority`. Priority order is high, normal, low, then due date, then creation. Pagination applies after sorting, and any other `sort` value answers 400.
- The new migration `20261204120000_add_deadlines_priority.ts` adds the column with a check constraint.

**Web**
- The new-deadline form has a `Priority` select, default `normal`.
- The page has a `Sort by` select with `Due date` and `Priority`. Changing it goes back to page 1.
- Each deadline shows as `<title> - due <date> - <priority> priority`.

**Tests**
- New API tests in the repository, service and route test files cover the default, validation, patching, sort order and pagination after sorting.
- New web tests cover adding a high-priority deadline and sorting by priority. The existing web tests now expect the new list text.
- In `mocks/handlers.ts`, the 12th mock deadline is now `high`, so the priority-sort test can tell the orders apart.

I edited the existing deadlines module by hand, because the `resource-slice` schematic is for adding new resources, not extending one.
