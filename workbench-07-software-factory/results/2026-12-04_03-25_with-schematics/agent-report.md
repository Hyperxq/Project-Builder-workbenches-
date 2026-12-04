To-dos are added to the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I generated the base with the `resource-slice` schematic (parent `matter`), then changed it to match your spec. The generated code didn't fit in several places:

- **Contracts:**
  - `done` defaults to `false`.
  - `matterId` is required on the list query, and `done` accepts only `true` or `false`.
  - `matterId` can't be sent in a PATCH.
- **List order:** pending to-dos come first, then oldest first within each group.
- **Create and update:**
  - `Matter not found` and `Assignee not found` are checked before anything is written.
  - `assigneeId: null` unassigns.
  - An assignee counts as belonging to the firm if the user has a membership in that tenant.
- **Web:** I added the `To-dos` page and nav entry as described. The matter selector is capped at the first 100 matters, the same limit the Notes page uses.

I added tests at every layer: repository, service, routes and the web page. The shared test helper now also clears the new table.

The repository checks assignees with a direct query on `memberships` instead of `scoped()`. That table has no `deleted_at` column, so it can't go through `scoped()`. The convention check didn't flag it.
