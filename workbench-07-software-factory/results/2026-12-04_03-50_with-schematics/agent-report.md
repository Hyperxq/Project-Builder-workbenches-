`GET /api/clients/:id/parties` now works. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, including the new tests. I didn't run `builder validate`.

- **Query:** the repository function `listByClient` in `parties.repository.ts` selects parties whose matter has that `clientId`. It goes through `scoped()` for both the parties and the matters, so deleted matters, deleted parties and other firms' rows are left out. Results are newest first, and ties are ordered by id.
- **Service:** `listClientParties` in `clients.service.ts` checks the client first and throws `Client not found` (404) if it's unknown or belongs to another firm. Otherwise it returns the usual `{ items, page, pageSize, total }`, so a client with no linked matters gets an empty page.
- **Route:** it's registered in `clients.routes.ts` with `requireAuth` and `requireAccess('clients:read')`, so viewers can use it. A non-UUID `:id` returns 400, no credentials returns 401, and a user outside the firm returns 403.
- **Shape:** each item is the party as the other party endpoints return it, including `matterId`.
- **Tests:** I added tests at three levels.
  - Repository: unlinked, deleted-matter and deleted-party exclusion, ordering, and tenant isolation.
  - Service: unknown client and the empty page.
  - Routes: pagination, 404 for another firm's client, 400, 401 and 403.

I didn't add a new contract schema, since the endpoint reuses `ClientListQuery` and `ClientIdParam`.
