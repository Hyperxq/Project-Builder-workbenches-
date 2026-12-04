Matters now have an optional `clientId`, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. `builder validate` reports no findings.

- **Database:** a new migration adds a nullable `client_id` column to `matters`, referencing `clients.id`, plus an index on `(tenant_id, client_id)`.
- **API responses:** every matter now includes `clientId`, which is `null` when no client is linked.
- **Create and update:** `POST /api/matters` and `PATCH /api/matters/:id` accept `clientId`, and `PATCH` with `clientId: null` unlinks the client. A `clientId` that isn't a client of the same firm answers 404 with `Client not found`, and the matter is not created or changed. A non-UUID answers 400.
- **List filter:** `GET /api/matters?clientId=<id>` lists only that client's matters. It combines with `status` and with pagination.
- **Web app:** the only change is `apps/web/src/mocks/handlers.ts`, where the mock matters get `clientId: null` so they match the new shape.
- **Tests:** I added route tests in `matters.routes.test.ts`. They cover linking, filtering with `status` and pagination, unlinking, 404 for unknown and other-firm clients, and 400 for a non-UUID. I didn't add separate repository or service tests for the new field.

I made the changes by hand rather than with the `resource-slice` schematic, because that one only creates new resources.
