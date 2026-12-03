Matters now have an optional `clientId`, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't use a Project Builder schematic and wrote the change by hand.

- **Schema:** a new migration adds a nullable `client_id` column to `matters`, with an index on `tenant_id` and `client_id`.
- **Contracts:** every matter response includes `clientId`, which is `null` when no client is linked. `POST` accepts it as optional. `PATCH` accepts it too, and `clientId: null` unlinks the client. The list query accepts `clientId`, and a value that isn't a UUID gets a 400.
- **Client check:** create and update look the client up within the same firm first. If it isn't found, the API answers 404 with `Client not found` and writes nothing. The check runs in the same transaction as the write.
- **Filtering:** `GET /api/matters?clientId=<id>` filters by client, and it combines with `status` and pagination.
- **Web app:** I only added `clientId: null` to the mock matters in `mocks/handlers.ts` so the typecheck passes.

I added tests to `matters.routes.test.ts`. They cover linking, filtering by client alone, with `status` and with pagination, and unlinking. They also cover the 400 for a non-UUID `clientId` and the 404 for an unknown or other-firm client, including that a rejected `PATCH` changes nothing. I didn't add separate repository or service tests for the new field.
