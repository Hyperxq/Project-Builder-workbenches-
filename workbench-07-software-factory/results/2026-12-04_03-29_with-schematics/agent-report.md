Matters can now be linked to a client, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Database:** a new migration adds a nullable `client_id` column on `matters`, with a foreign key to `clients`. I didn't edit any existing migration.
- **Matter shape:** every matter returned by the API includes `clientId`, which is `null` when no client is linked. `clientName` is unchanged.
- **Create and update:** `POST /api/matters` and `PATCH /api/matters/:id` accept `clientId`, and `PATCH` with `clientId: null` unlinks the client. A `clientId` that isn't a client of the same firm answers 404 with `Client not found`, and nothing is created or changed. A `clientId` that isn't a UUID answers 400.
- **Filtering:** `GET /api/matters?clientId=<id>` lists only that client's matters. It combines with the `status` filter and with pagination. A `clientId` that isn't a UUID on this endpoint also answers 400.
- **Web app:** the only change is the mock handlers in `apps/web/src/mocks/handlers.ts`, which now include `clientId: null`. Without it the web typecheck failed.

I added route tests for linking, unlinking, filtering, 404 and 400. I also added a repository test for the client filter. There is no new service test; the service-level 404 is only exercised through the route tests.
