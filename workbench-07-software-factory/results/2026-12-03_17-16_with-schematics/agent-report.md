Deadlines now have a `priority` (`low`, `normal` or `high`, default `normal`), and the list endpoint and web page can sort by it. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, and `builder validate` reports no findings. I didn't run a Project Builder schematic, because this change extends an existing resource rather than adding a new one.

**API**
- `POST /api/deadlines` accepts an optional `priority`, and `PATCH /api/deadlines/:id` can change it. Every deadline returned includes it. Any other value answers 400.
- `GET /api/deadlines?matterId=<id>&sort=priority` returns `high`, then `normal`, then `low`. Within a priority the order is `dueDate` earliest first, then creation. `sort=dueDate` is the default and keeps the current order. Any other `sort` value answers 400. Pagination applies after sorting.
- A new migration, `20261203200000_add_priority_to_deadlines.ts`, adds the column with a default of `normal`. A database check constraint rejects values outside the three. Existing rows become `normal`.

**Web app**
- The new-deadline form has a `Priority` select with `low`, `normal` and `high`, defaulting to `normal`.
- The page has a `Sort by` select with `Due date` and `Priority`, defaulting to `Due date`. Changing it goes back to page 1.
- Each deadline reads `<title> - due <date> - <priority> priority`.
- I updated the MSW handlers in `mocks/handlers.ts` so the mock list sorts the same way.

**Tests**
- I updated the existing web test assertions to the new line format.
- I added tests in the repository tests (default priority, sort order, paging after sorting) and the route tests (create, patch and sort, plus the 400 cases).
- I also added a web test that adds a `high` deadline and switches `Sort by` to `Priority`.
