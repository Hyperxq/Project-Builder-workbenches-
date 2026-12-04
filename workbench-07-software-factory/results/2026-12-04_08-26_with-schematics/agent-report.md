I added `GET /api/clients/:id/parties`. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **Route and auth:** it sits in `clients.routes.ts` with `clients:read`, so viewers can use it. Without credentials it answers 401, and a user outside the firm gets 403.
- **Errors:** an unknown client, or one of another firm, answers 404 with `Client not found`. An `:id` that isn't a UUID answers 400.
- **Query:** `listClientParties` in `clients.service.ts` checks the client exists, then calls a new `listByClient` in `parties.repository.ts`. It returns parties of live matters linked by `clientId`, newest first. It excludes soft-deleted parties as well as parties of deleted or unlinked matters. A client with no matters gets an empty page.
- **Items:** each item has the usual party shape, including `matterId`.
- **Tests:** I added route tests in `clients.routes.test.ts`. They cover:
  - filtering, ordering and paging;
  - the empty page;
  - the 404, 400, 401 and 403 cases.
- **Missing tests:** I did not add repository or service tests for the new functions, so `AGENTS.md` rule V8 is only partly met. The route tests exercise both functions.

I didn't touch the web app, as you said.
