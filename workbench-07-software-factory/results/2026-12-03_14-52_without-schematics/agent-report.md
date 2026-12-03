`GET /api/clients/:id/parties` is in place, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

It lists the parties of every live matter whose `clientId` is that client, newest first, as `{ items, page, pageSize, total }`. Parties of other matters and of deleted matters are left out, and a client with no linked matters gets an empty page. Each item has the usual party fields plus `matterId`.

- **Access:** the route uses `clients:read`, so viewers can call it, and the usual 401/403 rules apply. An unknown client, or one from another firm, answers 404 `Client not found`. An `:id` that isn't a UUID answers 400.
- **Ordering:** parties created at the same moment are ordered by id, so paging stays stable.
- **Code:** the route, service and repository code is in the clients module. I added `ClientPartiesQuery` and `ClientPartyPageSchema` to `packages/contracts/src/clients.ts`.
- **Duplicated mapping:** the party row-to-item mapping is duplicated in the clients repository. The existing parties repository keeps its own copy and I didn't touch it.
- **Tests:** I added tests to the existing clients repository, service and route test files. They cover:
  - the matter filtering (unlinked, deleted and other-firm cases)
  - ordering and paging
  - the 400, 401, 403 and 404 answers
  - viewer access
