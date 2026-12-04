Matters now have an optional `clientId`, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Reads:** every matter the API returns includes `clientId`, which is `null` when no client is linked. `clientName` is unchanged.
- **Writes:** `POST /api/matters` accepts an optional `clientId`. `PATCH /api/matters/:id` accepts it too, and `clientId: null` unlinks the client.
- **Errors:** a `clientId` that isn't a client of the same firm (including a deleted one) answers 404 `Client not found`, and nothing is created or changed. A `clientId` that isn't a UUID answers 400.
- **Filtering:** `GET /api/matters?clientId=<id>` lists only that client's matters. It combines with `status` and with pagination. A `clientId` that matches no client simply returns an empty list rather than a 404.
- **Schema:** a new migration, `20261204050000_add_matters_client_id.ts`, adds a nullable `client_id` column on `matters`, with an index and a foreign key to `clients`.
- **Web:** the app is untouched apart from `apps/web/src/mocks/handlers.ts`, where the mock matters now carry `clientId: null` so the types still check.
- **Tests:** I added route tests for linking, filtering, combining with status and pagination, unlinking, the 404 and 400 cases, and a client from another firm. There is also a repository test and a service test.

I hand-wrote this rather than using a generator. The schematics here are a resource generator and a conventions check, and this change adds a field to an existing resource. I didn't run `builder validate`, so I haven't seen its result.
