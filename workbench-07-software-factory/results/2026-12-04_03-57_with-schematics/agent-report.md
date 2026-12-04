To-dos are in, in the API and in the web app. `pnpm typecheck` and `pnpm test` pass (246 API tests, 36 web tests). `pnpm lint` shows no output after I removed an unused import. `builder validate` reports no findings.

I started from the `resource-slice` schematic and then adapted its output to your spec. The rest of this note is what I changed on top of it.

- **API:** the list endpoint, create, update and delete follow your spec: 400, 404 and `Assignee not found` rules, role permissions, soft delete. I also kept a `GET /api/todos/:id`, which the schematic generated and you didn't ask for.
- **Assignee check:** a user counts as belonging to the firm if they have a membership in it, so `todos.repository.ts` reads `memberships` directly. That table has no `deleted_at`, so it can't go through `scoped()`. `auth/require-access.ts` already queries it the same way.
- **Update:** the matter can't change. `matterId` in a PATCH body is ignored. If it's the only field, the request answers 400 because nothing else was sent.
- **Web:** a `To-dos` nav entry and a page with the heading, the `Matter` select, the `Title` field with `Add to-do`, and the checkbox list. Toggling a checkbox saves `done`. Paging is 10 per page with `Previous`, `Next` and `Page <n> of <total pages>`, and `Could not load to-dos.` shows on failure.
- **Mock data:** I added a PATCH handler to `mocks/handlers.ts`.
- **Tests:** repository, service and route tests on the API side, and `TodosPage.test.tsx` on the web side.
- **Migration:** a new file, `20261204100001_create_todos.ts`.

I didn't start the app or try the page in a browser.
