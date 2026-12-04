To-dos are in, for both the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the `resource-slice` schematic, with `matter` as the parent, then edited its output to fit your spec. The schematic's defaults didn't match in a few places:

- **List:**
  - `GET /api/todos` now requires `matterId` (400 if missing or not a UUID) and accepts `done=true|false`.
  - It sorts pending first, then oldest first.
- **Create:** an unknown matter gives 404 `Matter not found`. An assignee who isn't a member of the firm gives 404 `Assignee not found`, and nothing is created.
- **Update:** the matter can't change, and a body with only `matterId` or no fields is a 400. `assigneeId: null` unassigns. The assignee check applies here too.
- **Delete:** it is a soft delete, so a second delete gives 404.
- **Assignee check:** it looks for a membership in the firm, so any role counts, including viewers.
- **Web page:**
  - The nav entry and heading read `To-dos`.
  - The `Matter` select lists up to 100 matters and defaults to the first. A firm with more than 100 matters would not see the rest.
  - Toggling a checkbox saves `done`.

I replaced the generated API tests (repository, service, routes) and wrote the page tests and the MSW handlers.
