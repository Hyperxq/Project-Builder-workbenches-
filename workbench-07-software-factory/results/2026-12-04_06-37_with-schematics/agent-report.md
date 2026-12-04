Matters can now be linked to a client, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I did not run `builder validate`.

- **Migration:** `20261204070000_add_client_id_to_matters.ts` adds a nullable `client_id` column to `matters` that references `clients`, with an index on tenant and client. It has both `up` and `down`.
- **API:** every matter returned now has `clientId`, `null` when no client is linked. `clientName` is unchanged.
- **Create and update:** `POST /api/matters` and `PATCH /api/matters/:id` accept `clientId`, and `clientId: null` on a patch unlinks the client.
- **Errors:** a `clientId` that isn't a client of the same firm answers 404 `Client not found` and changes nothing. A `clientId` that isn't a UUID answers 400, on the body and on the list query alike.
- **Filter:** `GET /api/matters?clientId=<id>` lists only that client's matters. It combines with `status` and with pagination.
- **Web:** I only added `clientId: null` to the mock matters in `apps/web/src/mocks/handlers.ts` so the web app typechecks. The app itself has no other changes.
- **Tests:** I added repository, service and route tests, in the existing matters test files. They cover linking, unlinking, filtering, the filter combined with `status`, a client from another firm, and a non-UUID id. I did not add a test for the filter combined with pagination.

I did not use the `resource-slice` schematic, since it only scaffolds new resources.
