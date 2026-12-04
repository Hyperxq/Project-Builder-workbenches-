Matters now have an optional `clientId`, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Schema:** a new migration adds a nullable `client_id` column to `matters`. The existing `clientName` field is unchanged.
- **API output:** every matter returned by the API includes `clientId`, and it is `null` when no client is linked.
- **Create and update:** `POST /api/matters` and `PATCH /api/matters/:id` accept `clientId`. Sending `clientId: null` on a patch unlinks the client.
- **Client check:** the matters service looks the client up within the same firm. If it isn't found, the API answers 404 `Client not found`, and nothing is created or changed.
- **Validation:** a `clientId` that isn't a UUID answers 400, on the body fields and on the list filter.
- **Filter:** `GET /api/matters?clientId=<id>` lists only that client's matters, and it combines with `status` and pagination.
- **Web app:** the only change was adding `clientId` to the mock matters in `apps/web/src/mocks/handlers.ts`, so the web typecheck and tests keep passing.
- **Tests:** I added route tests in `matters.routes.test.ts`. They cover:
  - linking and unlinking a client;
  - the `clientId` filter combined with `status` and pagination;
  - the 404 for a client from another firm or one that doesn't exist, including that a failed patch changes nothing;
  - the 400 for a non-UUID `clientId`.

I didn't add repository or service tests for the new field.

I wrote this by hand and didn't run a Project Builder schematic, because this changes an existing resource rather than adding a new one.
