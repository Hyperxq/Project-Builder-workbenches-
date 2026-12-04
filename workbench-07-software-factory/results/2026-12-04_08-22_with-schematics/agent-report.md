Deadlines now have a `priority` and can be sorted by it, in both the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings. I wrote the change by hand and didn't use a schematic.

**API**
- A new migration adds `priority` to `deadlines` as text, defaulting to `normal`. A database check constraint allows only `low`, `normal` and `high`.
- `POST /api/deadlines` takes an optional `priority`, and `PATCH /api/deadlines/:id` can change it. Every deadline returned includes it, and any other value answers 400.
- `GET /api/deadlines` takes `sort=dueDate` (the default) or `sort=priority`. Priority order is high, normal, low. Ties break by due date, then creation, and pagination applies after sorting. Any other `sort` value answers 400.

**Web**
- The new-deadline form has a `Priority` select with `low`, `normal` and `high`. It defaults to `normal` and resets after a deadline is added.
- The page has a `Sort by` select with `Due date` (default) and `Priority`. Changing it returns the list to page 1, which you didn't ask for.
- Each deadline shows as `<title> - due <date> - <priority> priority`. I updated the existing page tests to expect the new text.

I added API tests at the repository, service and route level, plus a web test that adds a high-priority deadline and sorts by priority. I also updated the MSW handlers to support `priority` and `sort`.
