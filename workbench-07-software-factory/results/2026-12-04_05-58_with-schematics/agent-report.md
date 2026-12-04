`GET /api/clients/:id/parties` is in place, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate`, so the end-of-session check hasn't been run.

- **Listing:** it returns parties of live matters whose `clientId` is that client, newest first, as `{ items, page, pageSize, total }`. Each item has the same shape as the other party endpoints, including `matterId`. The query is a new `listParties` in `clients.repository.ts`.
- **Parties excluded:** parties of matters linked to other clients or to no client are left out. So are parties of deleted matters and deleted parties themselves.
- **Empty and error cases:** a client with no linked matters gets an empty page. An unknown client or one from another firm gets 404 `Client not found`. A non-UUID `:id` gets 400. The 401 and 403 answers come from the same auth middleware as the other client routes.
- **Access:** the route uses `clients:read`, so viewers can call it.
- **Tests:** I added repository, service and route tests in the existing clients test files. They cover the cases above, including 401, 403 and the viewer read.

I reused the existing `page` and `pageSize` query parsing from the client list rather than adding a new contract schema.
