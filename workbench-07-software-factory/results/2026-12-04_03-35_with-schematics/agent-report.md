Deadlines are added to the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I generated the base with the `resource-slice` schematic (a deadline belonging to a matter, with `title` and `dueDate`), then changed it to fit your spec:

- **List:** `matterId` is required and must be a UUID, otherwise 400. Items come back earliest `dueDate` first, with ties broken by creation order.
- **Create:** a matter that isn't in the same firm answers 404 `Matter not found`.
- **Update:** `matterId` is no longer accepted in a PATCH body. It is ignored if sent, not rejected with a 400.
- **Roles:** viewers can only read, members can also create and update, and only admins can delete.
- **Web:** the page has a `Matter` select, the form with `Title`, `Due date` and `Add deadline`, and items shown like `File reply - due 3/7/2026`. It paginates 10 per page. The nav entry is added.

The migration is a new file, `20261204060001_create_deadlines.ts`.

I rewrote the generated repository, service, route and page tests, and the MSW handlers, around real matters. They cover ordering, title and date validation, and the 404s. They also cover the role rules and firm isolation.

The generator also created a `GET /api/deadlines/:id` endpoint, which you didn't ask for. I left it in, and it follows the same read permission as the list.
