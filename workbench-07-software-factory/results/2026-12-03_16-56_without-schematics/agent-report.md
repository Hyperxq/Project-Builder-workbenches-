To-dos are in, on both the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass.

- **API:** `GET`, `POST`, `PATCH` and `DELETE` under `/api/todos`, built on the Deadlines module. It has a new `todos` table (migration 20), the shared schemas in `packages/contracts/src/todos.ts`, and the repository, service and routes. The role rules and error messages are as you specified.
- **Web:** a `To-dos` entry in the navigation and a page built as you described. A `Could not add to-do.` message also shows if creating fails, and `Could not update to-do.` if toggling `done` fails. The two were not in your list.
- **Tests:** repository, service and route tests for the API, and `TodosPage.test.tsx` with MSW handlers for the web.

Three behaviours the spec left open:
- **Assignee check:** an assignee counts as belonging to the firm if they have a membership in that tenant. That lookup goes straight to `memberships`, because that table has no `deleted_at` for `scoped()` to filter on.
- **Order of checks on `PATCH`:** an unknown to-do answers `Todo not found` before the assignee is checked.
- **Matter field on `PATCH`:** a `matterId` in the body is ignored, so the matter never changes.

I didn't wire the `done` filter into the web page, since the spec only asks for it on the API.
