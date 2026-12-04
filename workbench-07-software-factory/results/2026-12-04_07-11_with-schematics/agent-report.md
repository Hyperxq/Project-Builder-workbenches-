Deadlines are in, with the API under `/api/deadlines` and a new `Deadlines` page in the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I generated the base with the repo's `default:resource-slice` schematic and then adjusted it to your spec:

- **List:** `matterId` is required and must be a UUID, otherwise the answer is 400. Results are ordered by `dueDate`, then by creation order.
- **Create:** a `matterId` that isn't a matter of the same firm answers 404 with `Matter not found`.
- **Update:** only `title` and `dueDate` can be changed. A `matterId` in a PATCH body is silently ignored rather than rejected.
- **Web page:**
  - The `Matter` select defaults to the first matter.
  - Deadlines show as `File reply - due 3/7/2026`.
  - Pagination is 10 per page with the `Page <n> of <total pages>` text.
  - A failed load shows `Could not load deadlines.`

The generated code also gave `GET /api/deadlines/:id`, which you didn't ask for. I left it in.

The new tests cover the repository, service, routes and the web page. They include the date validation (`2026-13-40`), the ordering, the cross-firm 404, the role permissions and the second delete answering 404.

I checked the app only through the test suite, not in a browser or against a running database.
