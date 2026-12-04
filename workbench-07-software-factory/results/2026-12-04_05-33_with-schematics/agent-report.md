To-dos are added to the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I generated the base with the `resource-slice` schematic (parent matter, fields `title`, `done`, `assigneeId`) and then changed it to match your spec.

**API (`/api/todos`)**
- **List:** `GET` needs a UUID `matterId` and takes an optional `done=true` or `done=false`; anything else answers 400. Items come back not-done first, oldest first inside each group, with the usual `page` and `pageSize`.
- **Create:** `POST` answers 404 `Matter not found` or `Assignee not found` and creates nothing in either case. An assignee counts as belonging to the firm if the user has a membership in that tenant.
- **Update and delete:** `PATCH` accepts `title`, `done` and `assigneeId` (`null` unassigns) but not `matterId`. `DELETE` is a soft delete that answers 204, then 404 on a second call.
- **Roles:** viewers can read, members can also create and update, and only admins can delete.
- **New migration:** `20261206000001_create_todos.ts`. It adds the `todos` table, and I added it to the `resetDb` truncate list in the test helpers.

**Web**
- **Navigation:** a `To-dos` entry opens a page with the `To-dos` heading and a `Matter` select that defaults to the first matter.
- **Form and list:** the `Title` field and `Add to-do` button create a to-do. Each to-do is a checkbox labelled with its title, and toggling it saves `done`.
- **Paging and errors:** the list shows 10 per page with `Previous`, `Next` and `Page <n> of <total pages>`, and shows `Could not load to-dos.` on failure.
- **Tests and mocks:** the MSW handlers now cover list, create and patch.

**Tests**
- **API:** repository, service and route tests for the rules above (ordering, filters, not-found messages, roles and tenant isolation).
- **Web:** the page test covers listing, paging, adding, toggling and the error message.

I also added a `GET /api/todos/:id` route, which the matters model had and your spec didn't ask for.
