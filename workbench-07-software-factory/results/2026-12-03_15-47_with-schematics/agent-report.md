Deadlines now have a `priority` (`low`, `normal` or `high`, default `normal`) and can be sorted by it in the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings. I added repository, service, route and web page tests for the new behaviour. I didn't run a schematic, since I hand-wrote the change by following the Matters/deadlines pattern.

- **API:**
  - `POST /api/deadlines` takes an optional `priority` and `PATCH /api/deadlines/:id` can change it.
  - Every returned deadline includes it, and any value other than the three answers 400.
  - `GET /api/deadlines?matterId=<id>&sort=priority` orders high, then normal, then low, then by `dueDate` and creation time. Pagination applies after sorting.
  - `sort=dueDate` is the default and keeps the current order. Any other `sort` value answers 400.
- **Database:** a new migration, `20261203200000_add_deadlines_priority.ts`, adds a `priority` column with a default of `normal` and a check that only the three values are allowed. Existing deadlines become `normal`.
- **Web:** the new-deadline form has a `Priority` select and the page has a `Sort by` select (`Due date` or `Priority`). Each deadline shows as `<title> - due <date> - <priority> priority`. I updated the existing page tests to the new text.

I also updated the MSW mock handlers so the web tests exercise priority and sorting.
