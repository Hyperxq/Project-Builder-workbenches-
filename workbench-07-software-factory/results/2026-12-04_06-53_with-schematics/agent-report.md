Deadlines now have a `priority` (`low`, `normal` or `high`, default `normal`) and can be sorted by it. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **API:**
  - `POST` accepts an optional `priority` and `PATCH` can change it.
  - Every deadline returned includes it, and any other value answers 400.
  - `GET /api/deadlines?matterId=<id>` takes `sort=dueDate` (the default) or `sort=priority`; any other `sort` value answers 400.
  - Priority order is `high`, `normal`, `low`. Within one priority it is due date, then creation time, earliest first. Pagination applies after sorting.
- **Database:** I added a migration, `20261208000000_add_priority_to_deadlines.ts`. It adds a `priority` column that defaults to `normal` and is limited to the three values. Existing deadlines become `normal`.
- **Web:**
  - The new-deadline form has a `Priority` select, default `normal`.
  - The page has a `Sort by` select with `Due date` and `Priority`.
  - Each deadline reads `<title> - due <date> - <priority> priority`.
  - Changing the sort goes back to page 1.
- **Tests:** I extended the repository, service, route and page tests to cover the default, create and update, invalid values, ordering and tie-breaking, pagination after sort, and the new select and list text. I also updated the web MSW handlers in `mocks/handlers.ts` to support `priority` and `sort`.

In the shared contract, `priority` is optional on create input, so existing callers that omit it still type-check. The database default supplies `normal`.
