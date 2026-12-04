Matters now have an optional `clientId`, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate`, so the repository checks that run when the session ends haven't been run.

- **Schema:** a new migration, `20261204090000_add_client_id_to_matters.ts`, adds a nullable `client_id` column to `matters`. It references `clients` and has an index on `(tenant_id, client_id)`. Existing migrations are untouched.
- **Responses:** every matter returned by the API includes `clientId`, `null` when no client is linked. `clientName` is unchanged.
- **Create and update:** `POST` and `PATCH` accept `clientId`, and `PATCH` with `clientId: null` unlinks the client. A `clientId` that isn't a live client of the same firm gets 404 `Client not found`, and nothing is created or changed. That includes soft-deleted clients. A `clientId` that isn't a UUID gets 400.
- **List filter:** `GET /api/matters?clientId=<id>` lists only that client's matters. It combines with `status` and with pagination. A non-UUID value gets 400.
- **Web:** I only changed the mock handlers in `apps/web/src/mocks/handlers.ts` so they return `clientId: null`. Nothing else in the web app changed.

I added tests at all three layers (repository, service and routes). They cover:
- linking, filtering and unlinking
- another firm's client
- an unknown client
- a non-UUID `clientId`
- the filter combined with `status` and with pagination

The routes test checks that a rejected create or patch leaves the data as it was. The service test checks that no audit row is written.
