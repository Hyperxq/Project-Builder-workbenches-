`GET /api/clients/:id/parties` is in place. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I did not run `builder validate`, and I did not use a Project Builder schematic; I wrote the code by hand following the Matters pattern.

- **Listing:** it returns the parties of non-deleted matters whose `clientId` is that client, newest first, as `{ items, page, pageSize, total }`. Parties created at the same instant are ordered by id so pages stay stable. Each item is a party as the other party endpoints return it, including `matterId`.
- **Empty and error cases:** a client with no linked matters gets an empty page. An unknown client or one from another firm gets 404 `Client not found`, and a non-UUID `:id` gets 400, both in the usual error format.
- **Access:** the route uses the existing `clients:read` check, so viewers can use it. No credentials give 401 and a user outside the firm gets 403.
- **Where the code lives:** the route and service are in the clients module, and the query is `listByClient` in the parties repository. I added `ClientPartiesQuery` and `PartyPageSchema` to the shared contracts.
- **Tests:** route tests cover the listing, paging, empty page, 404, 400, 401 and 403. There is one repository test and one service test for the new functions.
