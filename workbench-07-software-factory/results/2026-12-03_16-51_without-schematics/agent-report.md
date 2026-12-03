`GET /api/clients/:id/parties` is in place. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Listing:** the endpoint returns the parties of the client's live matters, newest first. Each item has the same shape the other party endpoints return, including `matterId`. Parties of deleted matters and of matters linked to other clients are left out. Items with the same `createdAt` are ordered by id.
- **Pagination:** it takes `page` and `pageSize` like the other list endpoints and answers `{ items, page, pageSize, total }`. A client with no linked matters gets an empty page, with the default `pageSize` of 25.
- **Errors:** an unknown client, or one from another firm, answers 404 with `Client not found`. An `:id` that is not a UUID answers 400.
- **Access:** it uses `clients:read`, so viewers can use it. Without credentials it answers 401, and a user outside the firm gets 403.
- **Where the code is:** I put it in the clients module (repository, service and route) rather than the parties module. It reuses the clients "find or 404" check and the tenant-scoped queries.
- **Tests:** I added repository, service and route tests to the existing clients test files. They cover ordering, pagination, deleted and unlinked matters, firm isolation, the empty page, and the 400, 401, 403 and 404 answers.

I did not add a shared contract schema for the new response, since no web change is needed. Say if you want one added to `packages/contracts` for later use.
