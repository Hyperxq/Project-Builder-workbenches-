I added `GET /api/clients/:id/parties`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Listing:** it returns the parties of the client's linked matters, newest first, as `{ items, page, pageSize, total }` with the usual `page` and `pageSize` parameters. Each item is a party in the usual shape, with its `matterId`.
- **Exclusions:** parties of unlinked matters, of deleted matters, and soft-deleted parties are left out. A client with no linked matters gets an empty page.
- **Errors:** an unknown client or one of another firm gets 404 `Client not found`. A non-UUID `:id` gets 400, and the route is guarded by `clients:read`, so viewers can use it. Without credentials it answers 401, and a user outside the firm gets 403.
- **Where the code is:** the query is `listByClient` in `parties.repository.ts`. The service function is `listClientParties` in `clients.service.ts`, and the route is in `clients.routes.ts`. I did not add a new contract schema.
- **Tests:** route tests cover the listing, pagination, empty page, 404, 400, 401 and 403. There is also one repository test and one service test.

I did not touch the existing parties routes, which still query the database directly.
