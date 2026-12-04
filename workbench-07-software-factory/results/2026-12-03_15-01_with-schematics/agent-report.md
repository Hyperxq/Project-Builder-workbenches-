Matters now have an optional `clientId`, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate`. I also didn't use a Project Builder schematic, because this is a field added to an existing resource and I didn't look for one.

- **Contracts:** `clientId` is a nullable UUID on the matter, create, update and list-query shapes. A non-UUID `clientId` gets a 400.
- **Migration:** a new `matters.client_id` column that is nullable, references `clients.id` and has an index.
- **Create and update:** the matters service looks the client up in the same firm first. If it isn't found, it answers 404 `Client not found` and nothing is written. Sending `clientId: null` on `PATCH` unlinks the client.
- **Filtering:** `GET /api/matters?clientId=<id>` filters by client and works together with `status` and pagination.
- **Web app:** I only updated the MSW mock matters in `apps/web/src/mocks/handlers.ts` to include `clientId: null`, so they match the contract.
- **Tests:** I added route tests in `matters.routes.test.ts`. They cover linking, the client filter combined with `status` and with pagination, and unlinking. They also cover a client from another firm (404, nothing created or changed on create or `PATCH`) and a non-UUID `clientId` (400).

I didn't add separate repository or service tests for the new field. The route tests exercise it through both layers.
