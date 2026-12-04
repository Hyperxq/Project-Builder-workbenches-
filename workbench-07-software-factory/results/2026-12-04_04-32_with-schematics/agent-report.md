Matters now have an optional `clientId`, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. `builder validate` reports no findings.

- **Storage:** a new migration, `20261204050000_add_matters_client_id.ts`, adds a nullable `client_id` column on `matters` that references `clients`. I didn't edit any existing migration.
- **Responses:** every matter now includes `clientId`, which is `null` when no client is linked. `clientName` is unchanged.
- **Create and update:** `POST /api/matters` accepts an optional `clientId`. `PATCH /api/matters/:id` accepts `clientId`, and `null` unlinks the client.
- **Errors:** a `clientId` that isn't a client of the same firm answers 404 with `Client not found`, and nothing is created, changed or audited. A `clientId` that isn't a UUID answers 400, on the body and on the list query alike.
- **Filtering:** `GET /api/matters?clientId=<id>` lists only that client's matters. It combines with `status` and with pagination.
- **Web app:** I only added `clientId: null` to the mock matters in `mocks/handlers.ts` so they still match the updated schema. I made no other web changes.
- **Tests:** I added tests at the repository, service and route level. They cover linking, unlinking, the combined filters, pagination, the 404 for an unknown or other-firm client, the 400 for a non-UUID, and the no-side-effects case.
