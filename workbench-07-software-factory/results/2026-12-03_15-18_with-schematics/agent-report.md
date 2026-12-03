Deadlines now have a `priority` and can be sorted by it, across the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

**API**
- **Migration:** a new migration adds a `priority` column to `deadlines`, with a check constraint on `low`, `normal` and `high` and a default of `normal`.
- **Create and update:** `POST /api/deadlines` takes an optional `priority` and `PATCH /api/deadlines/:id` can change it. Any other value answers 400, and every deadline returned includes `priority`.
- **Sorting:** `GET /api/deadlines?matterId=<id>` takes `sort=dueDate` (the default) or `sort=priority`. With `priority`, the order is high, normal, low, then due date, then creation, and pagination applies after that. Any other `sort` value answers 400.

**Web app**
- **Form and sort:** the new-deadline form has a `Priority` select (default `normal`). The page has a `Sort by` select with `Due date` and `Priority`.
- **List format:** each deadline reads like `File reply - due 3/7/2026 - normal priority`.
- **MSW handlers:** I updated them so the mocked list supports `sort=priority` and keeps the priority on create.

I added repository and route tests for the defaults, validation, patching and ordering. In the page tests I changed the existing expectations to the new list format and added tests for sorting and for adding a deadline with a chosen priority.

One typing choice: `CreateDeadlineInput` is now the input side of the schema, so callers can leave `priority` out. `DeadlineListQuery` stays as before, and the service accepts `sort` as optional.
