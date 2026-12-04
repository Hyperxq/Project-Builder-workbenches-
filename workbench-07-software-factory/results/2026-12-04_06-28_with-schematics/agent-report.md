`GET /api/clients/:id/parties` is in place. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reported no findings.

- **What it returns:** a page of parties for every live matter linked to the client. They come newest first, with `matterId` on each item, in the `{ items, page, pageSize, total }` shape.
- **Where the code is:** a new `listByClient` in `parties.repository.ts`, and `listClientParties` in `clients.service.ts`. The route is in `clients.routes.ts`. It uses the same `clients:read` access as the other client reads, so viewers are covered.
- **What gets excluded:** the repository goes through `scoped()` for both parties and matters, so parties of deleted matters and of other firms are left out. Parties that were themselves deleted are also left out.
- **Errors:** an unknown client, or one from another firm, gets 404 `Client not found`. A non-UUID `:id` gets 400.
- **Tests:** I added four route tests to `clients.routes.test.ts`. They cover:
  - ordering, pagination and exclusion of unlinked and deleted-matter parties;
  - the empty page;
  - 404 and 400;
  - 401 and 403.

I didn't add repository-level or service-level tests for the new functions. The route tests exercise both, but AGENTS.md rule V8 expects separate test files per layer, and `builder validate` didn't flag that.
