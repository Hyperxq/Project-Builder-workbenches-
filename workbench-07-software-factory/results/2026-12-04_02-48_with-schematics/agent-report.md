To-dos are in, across the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I used the `resource-slice` schematic with `matter` as the parent. It generated the migration, repository, service, routes, contracts, web feature and tests. I then changed the generated code to match your spec:

- **List:** `matterId` is required and must be a UUID. `done=true|false` filters, and any other value answers 400. Pending to-dos come first, then oldest first within each group.
- **Create and update:**
  - `done` defaults to `false`.
  - An unknown matter answers `Matter not found`.
  - An assignee who isn't a user of the firm answers `Assignee not found`, and nothing is created.
  - `assigneeId: null` unassigns.
  - `matterId` can't be patched.
  - A patch body with no valid field answers 400.
- **Delete:** it's a soft delete, so a second delete answers 404.
- **Web:** the page has the `To-dos` nav entry, the `Matter` select, the `Title` field with `Add to-do`, and checkboxes that save `done` when toggled. It paginates 10 per page and shows `Could not load to-dos.` on failure.
- **Tests:** repository, service, route and page tests, all rewritten to cover the rules above.

The generator also left in a `GET /api/todos/:id` route, which you didn't ask for. I kept it.

A user counts as belonging to the firm when they have a membership in the same tenant. That check is a plain query on `memberships` in the to-dos repository, because that table has no soft delete and so can't go through `scoped()`.
