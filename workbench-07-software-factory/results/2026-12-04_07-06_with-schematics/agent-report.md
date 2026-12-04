Matters can now be linked to a client. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate`, which the pipeline runs when the session ends.

- **Schema:** a new migration adds a nullable `client_id` column to `matters`, referencing `clients.id`. It is indexed together with `tenant_id`, and I didn't touch the existing migrations.
- **API output:** every matter returned by the API now includes `clientId`, which is `null` when no client is linked. `clientName` is unchanged.
- **Create and update:** `POST /api/matters` and `PATCH /api/matters/:id` accept `clientId`, and `clientId: null` on a patch unlinks the client. The service looks the client up in the same firm before writing anything. A missing or other-firm client gets 404 `Client not found`, and nothing is created or changed. A `clientId` that isn't a UUID gets 400.
- **Filter:** `GET /api/matters?clientId=<id>` combines with the `status` filter and with pagination. A non-UUID `clientId` there also gets 400.
- **Web app:** I only added `clientId: null` to the mock matters in `apps/web/src/mocks/handlers.ts` so they still match the contract. No UI change.

I added route tests in `matters.routes.test.ts`. They cover linking, the `clientId` filter on its own, with `status` and with pagination, unlinking, 404 for unknown and other-firm clients, and 400 for malformed ids. I didn't add repository or service tests for the new behaviour.

The main changes are in `matters.service.ts`, `matters.repository.ts` and `packages/contracts/src/matters.ts`.
