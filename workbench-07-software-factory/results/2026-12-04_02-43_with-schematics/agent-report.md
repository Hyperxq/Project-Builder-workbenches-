`GET /api/clients/:id/parties` is in place. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **Behaviour:** the route lists parties from the client's linked matters, newest first. It returns `{ items, page, pageSize, total }` and takes the usual `page` and `pageSize`.
- **What's excluded:** parties of unlinked matters and of deleted matters are left out. A client with no matters gets an empty page.
- **Errors and auth:** an unknown client or one from another firm gets 404 `Client not found`, and a non-UUID id gets 400. It uses the `clients:read` permission, so viewers can read it. Missing credentials give 401, and a user outside the firm gets 403.
- **Where the code is:** the route and service are in `clients.routes.ts` and `clients.service.ts`. The query is a new `listByClient` in `parties.repository.ts`, which goes through `scoped()` for both the parties and the matters.
- **Tests:** four route tests in `clients.routes.test.ts`. They cover the ordering and paging, the linked, unlinked and deleted matters, the empty page, 404 for unknown and foreign clients, 400, 401, 403, and viewer access.
- **Not added:** separate repository or service tests for the new functions. They're only exercised through the route tests.
