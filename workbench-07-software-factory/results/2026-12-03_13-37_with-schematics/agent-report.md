Deadlines are in, in both the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and so does `builder validate`, with no findings.

I started from the `resource-slice` schematic with `matter` as the parent, which generated the whole slice, then edited it to match your spec. These are the changes:

- **List:** `GET /api/deadlines` now requires a UUID `matterId` and answers 400 without one. It sorts by `dueDate`, then by creation time.
- **Create:** `POST` answers 404 `Matter not found` when the matter isn't in the same firm.
- **Update:** `PATCH` no longer accepts `matterId`, so the matter can't change. It still needs at least one of `title` or `dueDate`.
- **Web page:**
  - **Matter select:** it fills from the first 100 matters, so a firm with more than 100 matters won't see the rest. The first one is selected by default.
  - **Form:** `Title`, `Due date` (a date input) and `Add deadline`.
  - **List:** each deadline reads like `File reply - due 3/7/2026`, 10 per page, with `Previous`, `Next` and `Page n of m`.
  - **Failure message:** `Could not load deadlines.`
  - **Deadline mock handlers:** they filter by matter and sort by date.

I added API tests at the repository, service and route level. They cover ordering, the matter-not-found case, the fixed matter on `PATCH`, role limits, the second delete returning 404, and one firm not seeing another's deadlines. The web page has three tests: the list and pagination, adding a deadline, and the load error.

The generated code also gave deadlines a `GET /api/deadlines/:id` route. I left it in because the generated tests use it. Say if you'd rather drop it.
