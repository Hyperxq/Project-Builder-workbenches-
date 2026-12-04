To-dos are now in the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, and the new tests are included.

- **API:** `/api/todos` has `GET`, `POST`, `PATCH /:id` and `DELETE /:id`, with the 400, 404 and role rules from your spec. It follows the Deadlines structure (contract, migration, repository, service, routes, repository/service/route tests). I also added `todos` to the `resetDb` truncate list in `test/helpers.ts`.
- **Web:** the `To-dos` page is built as specced and is in the nav. I added MSW handlers for the page's test.
- **Assignee rule:** users aren't tied to a firm directly, so "belongs to the firm" means the user has a membership in that firm. A user from another firm gives `Assignee not found`, and nothing is created or changed. If the to-do id doesn't exist, `PATCH` returns `Todo not found`, which is checked before the assignee.
- **Soft delete:** `DELETE` soft-deletes the to-do, as the other resources do.
- **Done toggle:** the page sends only `{ done }` when you toggle a checkbox.
- **Page size:** the page asks for 10 per page, while the API's default `pageSize` stays 25.

The migration is `20261207000001_create_todos.ts`. I didn't run `pnpm db:migrate`; the API tests migrate their own test database.
