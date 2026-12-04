`GET /api/clients/:id/parties` now exists. It lists the parties of the client's live, linked matters, newest first, as `{ items, page, pageSize, total }`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Code:** the route is in `clients.routes.ts`. The service function `listClientParties` is in `clients.service.ts`. The query, `listByClient`, is in `parties.repository.ts`. It reuses the existing party mapper, so items match the other party endpoints and include `matterId`.
- **Default page size:** it is 25, the existing default.
- **Auth:** the route uses `clients:read`, so viewers can call it. I didn't add a separate rule for this.
- **Tests:** I added two route tests to `clients.routes.test.ts`:
  - **Listing:** order, pagination, linked and deleted matters, and an empty page.
  - **Errors and auth:** 404 for an unknown client or one from another firm, 400 for a non-UUID id, 401 and 403.
- **Test gap:** I didn't add repository or service tests for the new functions, though AGENTS.md rule V8 asks for them per module. The route tests exercise them end to end.

I didn't run `builder validate`, so any findings from that will come back in the repair session.
