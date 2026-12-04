Matters can now be linked to a client with an optional `clientId`. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **Responses:** every matter now includes `clientId`, which is `null` when no client is linked. `clientName` is unchanged.
- **Create and update:** `POST /api/matters` accepts an optional `clientId`. `PATCH /api/matters/:id` accepts it too, and `clientId: null` unlinks the client.
- **Errors:** a `clientId` that isn't a client of the same firm answers 404 `Client not found`, and nothing is created or changed. A non-UUID answers 400.
- **List filter:** `GET /api/matters?clientId=<id>` returns only that client's matters. It works together with `status` and with pagination.
- **Database:** there's a new migration, `20261204090000_add_matters_client_id.ts`, that adds a nullable `client_id` column to `matters`.
- **Web app:** the only change is `clientId: null` added to the mock matters in `mocks/handlers.ts`, so the matter schema still parses.

I added tests at all three levels:
- Repository: storing `clientId`, filtering the list by it, and unlinking.
- Service: a client from another firm is rejected on create and update, with nothing written.
- Routes: link, filter with `status` and pagination, unlink, and the 404 and 400 cases.
