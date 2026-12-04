Deadlines are in, for both the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the `resource-slice` schematic with `matter` as the parent, then changed what it generated to fit your spec:

- **API:** `matterId` is required and must be a UUID on the list, and `PATCH` only accepts `title` and/or `dueDate`. A deadline's matter can't be changed. Creating one for a matter outside the firm answers 404 `Matter not found`. The list sorts by `dueDate`, then by creation order. A `dueDate` like `2026-13-40` is rejected with 400.
- **Web:** the page has the `Matter` select (first matter selected by default) and the form with `Title`, a `Due date` date input and `Add deadline`. Items read like `File reply - due 3/7/2026`, 10 per page with `Previous`/`Next` and `Page n of m`. A failed load shows `Could not load deadlines.`. `Deadlines` is in the navigation.
- **Tests:** repository, service and route tests cover the date validation, ordering, roles, firm isolation and the delete/404 behaviour. There is also a page test using MSW handlers.

The generated `GET /api/deadlines/:id` route is still there. You didn't ask for it, but it's harmless and matches the Documents resource.

I added a new migration, `20261205000001_create_deadlines.ts`. Run `pnpm db:migrate` to create the table in a dev database.
