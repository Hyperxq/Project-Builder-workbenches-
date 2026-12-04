Deadlines are in, on both the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the `resource-slice` schematic with `matter` as the parent. I then changed the generated code to match your spec:

- **Listing:** `matterId` is required and must be a UUID, otherwise 400. Results are ordered by `dueDate`, then by creation time.
- **Create:** a `matterId` that isn't a matter of the same firm answers 404 `Matter not found`.
- **Update:** PATCH only accepts `title` and `dueDate`. A `matterId` in the body is ignored, so the matter can't change.
- **Dates and title:** `2026-13-40`, `2026-02-30` and non-dates are rejected with 400. A title of 0 or over 200 characters (after trimming) is rejected too.
- **Web page:** there is a `Deadlines` nav entry, a `Matter` select, the `Title` and `Due date` fields and an `Add deadline` button. Items show as `File reply - due 3/7/2026`. The list is paginated 10 per page with `Previous`, `Next` and `Page n of N`, and shows `Could not load deadlines.` on failure.
- **Tests:** I added repository, service and route tests, plus the page test with MSW handlers. The route tests cover list ordering, the required `matterId`, and the date and title validation.

The schematic also generated a `GET /api/deadlines/:id` endpoint, which you didn't ask for. I left it in, and it follows the same permission and firm rules as the rest.
