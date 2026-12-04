Deadlines now have a `priority` (`low`, `normal` or `high`, default `normal`), and the list can be sorted by it. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate`, and I didn't use a Project Builder schematic; I edited the existing deadlines module by hand.

**API**
- **Schema:** a new migration, `20261208000000_add_deadlines_priority.ts`, adds a `priority` column with a check constraint. Existing rows become `normal`.
- **Create and update:** `POST /api/deadlines` takes an optional `priority`, and `PATCH /api/deadlines/:id` can change it. Every deadline returned includes it.
- **Invalid values:** an invalid `priority` or an invalid `sort` answers 400.
- **Sorting:** `GET /api/deadlines?matterId=<id>&sort=priority` puts `high` first, then `normal`, then `low`. Within a priority the order is due date, then creation, then id. `sort` defaults to `dueDate`, and pagination applies after sorting.

**Web**
- The new-deadline form has a `Priority` select, and the page has a `Sort by` select with `Due date` and `Priority`.
- Each deadline reads like `File reply - due 3/7/2026 - normal priority`.
- Changing the sort goes back to page 1.

**Tests**
- **Repository:** default priority, updating priority, sort order across pages.
- **Routes:** creating and patching a priority, both sort orders, and the 400 cases.
- **Web page:** the Sort by and Priority selects.
- **Existing page tests:** updated for the new list text.
- **MSW mock data:** the last mock deadline is `high` so the sort has something to show.

I also loosened the repository and service function types so `priority` and `sort` are optional there. The existing service tests call them without those fields, and typecheck failed until I did.
