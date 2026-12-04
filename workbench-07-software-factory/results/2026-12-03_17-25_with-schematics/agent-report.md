To-dos are in, both the API under `/api/todos` and the web page. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the `resource-slice` schematic with `matter` as the parent, then changed what it generated to fit your spec. I did not touch the earlier migrations; the schematic added a new one for the `todos` table.

- **Ordering and filters:** the list puts pending to-dos first and the oldest first within each group. `matterId` is required and must be a UUID, and `done` accepts only `true` or `false`.
- **Matter and assignee checks:** `POST` returns 404 `Matter not found` for a matter outside the firm. For `assigneeId` I check that the user has a membership in the firm, since users have no firm of their own. A bad assignee returns 404 `Assignee not found`, on create and on `PATCH`, and nothing is created.
- **Updates:** `PATCH` accepts only `title`, `done` and `assigneeId`, so the matter cannot change.
- **Extra endpoint:** I kept `GET /api/todos/:id` from the generated code, although you didn't ask for it.
- **Web page:** the page is `To-dos` in the navigation, with the `Matter` select, the `Title` field and `Add to-do` button, and 10 per page with `Previous`/`Next`. Toggling a checkbox saves `done`, and a load failure shows `Could not load to-dos.`

I wrote the repository, service and route tests and the web page test with MSW handlers. They cover roles, tenant isolation, ordering, the `done` filter, pagination, the two 404s and the error case.
