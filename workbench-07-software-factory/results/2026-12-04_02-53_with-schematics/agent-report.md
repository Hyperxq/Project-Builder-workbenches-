Matters can now be linked to a client. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I wrote this by hand rather than running a schematic, since it changes an existing resource instead of adding a new one.

- **Data:** a new migration adds a nullable `client_id` column to `matters`, referencing `clients.id`, with an index on `tenant_id` and `client_id`.
- **API:** every matter now returns `clientId`, which is `null` when no client is linked. `POST` and `PATCH` accept `clientId`, and `PATCH` with `null` unlinks the client.
- **Errors:** a `clientId` that isn't a client of the same firm answers 404 `Client not found`. The check runs before the write, so nothing is created or changed. A `clientId` that isn't a UUID answers 400.
- **List filter:** `GET /api/matters?clientId=<id>` lists only that client's matters. It combines with the `status` filter and with pagination.
- **Web:** the only change is the MSW mock data in `mocks/handlers.ts`, which now includes `clientId: null`.
- **Tests:** I added route tests covering these cases:
  - the default `null`
  - linking on create and on update
  - unlinking
  - the filter alone, with `status`, and with pagination
  - a client id that doesn't exist
  - a client id from another firm
  - a non-UUID id on create and on the list query

  I did not add repository or service tests for the new behaviour.

A soft-deleted client is also rejected with 404 when you link it. If a client is deleted after matters were linked to it, those matters keep their `clientId`.
