Deadlines now have a `priority`, and the list can be sorted by it, in both the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reported no findings.

- **Database:** a new migration adds a `priority` column that defaults to `normal`. A check constraint limits it to `low`, `normal` or `high`. I didn't touch any existing migration.
- **API:** `POST` takes an optional `priority` and `PATCH` can change it. Every deadline returned includes it. Any other value, or an unknown `sort`, answers 400.
- **Sorting:** `GET /api/deadlines` takes `sort=dueDate` (the default) or `sort=priority`. With `priority`, the order is `high`, `normal`, `low`. Within a priority it falls back to due date, then creation. Pagination applies after sorting.
- **Web:** the form has a `Priority` select and the page has a `Sort by` select. Each item reads like `File reply - due 3/7/2026 - normal priority`. I updated the MSW handlers to match.
- **Tests:**
  - Repository tests cover the default priority, the sort order and pagination after sorting.
  - Route tests cover create, patch, invalid values and both `sort` options.
  - A page test adds a high-priority deadline, switches to `Sort by` Priority and checks it comes first.
  - I changed the existing page tests to expect the new `... - normal priority` text.
  - I added `sort: 'dueDate'` to one existing service test call, because the list query type now requires it.

I did not run `pnpm db:migrate` or `pnpm db:seed`. The API tests migrate their own `wb07_test` database, so the new migration was applied there when they passed.
