Deadlines are added to the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the `resource-slice` schematic with `matter` as the parent, then changed the generated code to match your spec:

- **List endpoint:** `matterId` is required and must be a UUID, otherwise the answer is 400. Results are ordered by `dueDate`, then creation time.
- **Create endpoint:** it checks the matter belongs to the same firm. Otherwise it answers 404 with `Matter not found`.
- **PATCH:** it only accepts `title` and `dueDate`, so the matter can't change.
- **Web page:** it has the `Matter` select, which shows the first matter by default and resets to page 1 when you switch. The form has `Title`, `Due date` and `Add deadline`. Each deadline reads like `File reply - due 3/7/2026`, and the list is paginated 10 per page with the `Page <n> of <total pages>` text.
- **Tests:** the generated tests are adapted, and I added cases for:
  - ordering by date
  - the 400 and 404 errors
  - member and admin permissions
  - firm isolation
  - matter switching in the web page
  - the `Could not load deadlines.` failure message

`GET /api/deadlines/:id` also exists, since the generator adds it. You didn't ask for it.

The `matter_id` column has no foreign key to matters, and the matter check happens only in the service on create.
