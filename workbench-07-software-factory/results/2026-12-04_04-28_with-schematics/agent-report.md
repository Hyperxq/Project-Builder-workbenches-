To-dos are in, in the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, and `builder validate` reports no findings.

I started from the `default:resource-slice` generator (table, repository, service, routes, contracts, web feature, tests) and adapted its output to your spec.

**API**
- **List order:** `GET /api/todos` lists pending to-dos first, oldest first within each group.
- **List filters:** `matterId` is required and must be a UUID. `done` accepts only `true` or `false`. Anything else answers 400.
- **Create:** `POST` answers 404 `Matter not found` or `Assignee not found`, and nothing is created in either case.
- **Update:** `PATCH` can't change the matter. It applies the same assignee rule, and `assigneeId: null` unassigns.
- **Assignee check:** a user counts as belonging to the firm if they have a membership in it.

**Web**
- The nav entry and page heading are `To-dos`, with the `Matter` select, the `Title` field and `Add to-do` button, and the checkbox list.
- Toggling a checkbox saves `done`.
- The list is paginated 10 per page, and a failed load shows `Could not load to-dos.`

**Tests:** I added repository, service, route and page tests. They cover ordering, the `done` filter, the 404 cases, roles, firm isolation and 400 validation.

One thing I did not do: a to-do's assignee can't be set from the web form. The spec's form has only a `Title` field, so assignees are API-only for now.
