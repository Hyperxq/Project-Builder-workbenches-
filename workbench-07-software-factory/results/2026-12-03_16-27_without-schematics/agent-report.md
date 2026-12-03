To-dos are now in the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, including the new tests.

**API.** `/api/todos` has `GET`, `POST`, `PATCH /:id` and `DELETE /:id`, with the roles, error messages and 404 on a second delete as you specified. The new `todos` table comes from a new migration, `20261204000001_create_todos.ts`.

**Assignee check.** There is no firm column on users, so an assignee counts as belonging to the firm if they have a membership in it. That lookup queries `memberships` directly rather than through `scoped()`, because that table has no `deleted_at`.

**Web.** There is a `To-dos` nav entry and a `TodosPage` that follows your spec for the matter select, the form, the checkbox list, pagination and the load-error text. Toggling a checkbox sends `PATCH` with `done`.

**Beyond the spec.** The page also shows `Could not add to-do.` and `Could not save to-do.` when those requests fail.

**Tests.** The API has repository, service and route tests for the new module. The web has MSW handlers and a page test. I also added `todos` to the tables that `resetDb` truncates.
