Matters now have an optional `clientId`, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Migration:** a new migration adds a nullable `client_id` column to `matters`, with an index on `(tenant_id, client_id)`. It has both `up` and `down`.
- **Responses:** every matter returned by the API includes `clientId`, which is `null` when no client is linked. `clientName` is unchanged.
- **Create and update:** `POST` and `PATCH` accept `clientId`, and `PATCH` with `clientId: null` unlinks the client. A `clientId` that isn't a client of the same firm answers 404 `Client not found`. In that case nothing is created or changed. A non-UUID `clientId` answers 400.
- **Filter:** `GET /api/matters?clientId=<id>` lists only that client's matters. It combines with `status` and with pagination.
- **Tests:** I added route tests for the new behaviour in `matters.routes.test.ts`. They cover linking, the `clientId` filter with `status` and pagination, unlinking, 404 for unknown and other-firm clients with nothing changed, and 400 for non-UUIDs. I did not add repository or service tests for the new code.
- **Web app:** the only change is that the MSW mock matters in `handlers.ts` now include `clientId: null`, so they match the updated contract.
- **Schematics:** I hand-edited the code instead of running a schematic, since the available ones generate new resources and this changes an existing one.
