Deadlines now have a `priority` (`low`, `normal` or `high`, default `normal`). The list can be sorted by it, and the web app shows and sets it. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate` or use a schematic.

- **API:**
  - `POST /api/deadlines` takes an optional `priority`, and `PATCH` can change it.
  - Every returned deadline includes it.
  - Any value other than `low`, `normal` or `high` answers 400.
- **Sorting:** `GET /api/deadlines?matterId=<id>&sort=priority` puts `high` first, then `normal`, then `low`, with earliest `dueDate` first inside each group. Ties break by creation time. `sort=dueDate` is the default and keeps the current order. Pagination applies after sorting, and an unknown `sort` answers 400.
- **Web:**
  - The new-deadline form has a `Priority` select, defaulting to `normal`.
  - The page has a `Sort by` select with `Due date` and `Priority`.
  - Each deadline reads like `File reply - due 3/7/2026 - normal priority`.
- **Migration:** a new migration, `20261204070000_add_deadlines_priority.ts`, adds the column. It defaults to `normal` and is limited to the three values by a check constraint. Existing deadlines become `normal`.
- **Tests:**
  - **Repository:** a priority-sort test with pagination.
  - **Routes:** priority default, create, patch and 400 cases, plus sorting and rejection of a bad `sort`.
  - **Web:** a page test that adds a `high` deadline and sorts by priority.
  - **Existing page tests:** updated for the new list text.
  - **Mock handlers:** updated for priority and sort.

I made `priority` and `sort` optional in the repository and service function signatures, because the existing tests call them without those fields. The API itself fills in the defaults.
