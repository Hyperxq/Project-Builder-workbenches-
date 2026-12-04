Matters can now be linked to a client, and `GET /api/matters?clientId=<id>` lists one client's matters. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate`, which the pipeline runs when the session ends.

- **Linking:** every matter returned by the API now has `clientId`, `null` when no client is linked. `POST` accepts an optional `clientId`. `PATCH` accepts it too, and `clientId: null` unlinks the client. `clientName` is unchanged.
- **Errors:** a `clientId` that isn't a client of the same firm answers 404 `Client not found`, and nothing is created or changed. A `clientId` that isn't a UUID answers 400, in the body and in the query string.
- **Filtering:** the `clientId` filter combines with `status` and with pagination.
- **Schema:** a new migration, `20261204060000_add_matters_client_id.ts`, adds a nullable `client_id` column on `matters` that references `clients.id`. It has both `up` and `down`.
- **Code:** the contract changes are in `packages/contracts/src/matters.ts`, and the matters repository and service carry the rest. I wrote this by hand rather than with a schematic, because it's a change to an existing resource and not a repeated pattern.
- **Web app:** the only change is that the MSW mock handlers in `apps/web/src/mocks/handlers.ts` now return `clientId: null`.
- **Tests:**
  - Route tests cover linking, filtering with `status` and pagination, unlinking, and the 404 for another firm's client with nothing changed. They also cover the 400s.
  - A service test checks that an unknown client creates no matter and no audit row.
  - A repository test covers the `clientId` filter.

I haven't tested what happens to a matter's link if its client is later deleted. Clients are soft-deleted, so the matter keeps the `clientId` of the deleted client.
