Deadlines now work end to end, on the API and in the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the repo's `resource-slice` schematic with `matter` as the parent, then changed the generated code where it didn't match your spec:

- **List:** `matterId` is required and must be a UUID, otherwise the answer is 400. Results are ordered by `dueDate`, then by creation time.
- **Create:** a `matterId` that isn't a matter of the same firm answers 404 with `Matter not found`.
- **Patch:** it accepts only `title` and `dueDate`. A body with neither, including one that only has `matterId`, answers 400.
- **Web page:** it has a `Matter` select (first matter selected by default) and a `Title` field. It also has a date-type `Due date` field and an `Add deadline` button. Items show as `File reply - due 3/7/2026`. Pagination is 10 per page, and the page shows `Could not load deadlines.` on failure.

The `Deadlines` nav entry came from the schematic. Roles, soft delete and audit rows follow the Matters pattern. The generated tests assumed the old behaviour, so I rewrote them and added cases for ordering, date and title validation, the cross-firm matter 404, and the 403s for viewers and members. They also cover admin-only delete with a 404 on the second delete.

The schematic also added a `GET /api/deadlines/:id` route, which you didn't ask for. I kept it, and the tests use it.
