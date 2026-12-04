Deadlines need a priority, and we want to sort by it.

- Deadlines get a `priority` that is `low`, `normal` or `high`. It defaults to `normal`. `POST /api/deadlines` accepts an optional `priority` and `PATCH /api/deadlines/:id` can change it. Every deadline returned by the API includes it. Any other value is invalid and answers 400.
- `GET /api/deadlines?matterId=<id>` takes an optional `sort` parameter that is `dueDate` (the default, the current order) or `priority`. With `priority`, `high` deadlines come first, then `normal`, then `low`, and inside the same priority the order is by `dueDate` earliest first (ties by creation, earliest first). Any other `sort` value answers 400. Pagination applies after sorting.
- In the web app, the new-deadline form gets a `Priority` select with `low`, `normal` and `high` (default `normal`). The page gets a `Sort by` select with the options `Due date` and `Priority` (default `Due date`) that makes the list use that order. Each deadline in the list is shown as `<title> - due <date> - <priority> priority`, for example `File reply - due 3/7/2026 - normal priority`.

Add tests. When you are done, `pnpm typecheck`, `pnpm lint` and `pnpm test` pass.
