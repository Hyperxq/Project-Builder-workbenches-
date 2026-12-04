To-dos are added to matters across the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass (266 API tests and 37 web tests), and `builder validate` reports no findings.

I generated the base with the `resource-slice` schematic (`todo` under `matter`) and then changed it to match your spec:

- **Listing:** `GET /api/todos` requires a UUID `matterId` and takes `done=true|false`, answering 400 for any other value. Pending to-dos come first, oldest first within each group.
- **Create and update:** `done` defaults to `false`. Create returns `Matter not found` and `Assignee not found` as 404s, and nothing is created. Update applies the same assignee check.
- **Matter is fixed:** `matterId` is not accepted on PATCH, so a to-do can't move to another matter.
- **Assignee check:** a user counts as belonging to the firm if they have a membership in that tenant.
- **Web:** the nav entry and page heading are `To-dos`. The page has the `Matter` select, a `Title` field with an `Add to-do` button, and a checkbox list that saves `done` when toggled. It paginates 10 per page and shows `Could not load to-dos.` on failure.
- **Migration:** a new `20261209000001_create_todos.ts`, with `done` defaulting to `false`.
- **Tests:** repository, service, route and page tests, covering ordering, the `done` filter, firm isolation, role permissions and both 404 messages.

The to-do routes also include `GET /api/todos/:id`, which the generator added and which wasn't in your spec. I left it in because it mirrors the other resources.
