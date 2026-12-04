Matters can now be linked to a client, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Schema:** a new migration adds a nullable `client_id` column to `matters`, with a foreign key to `clients`.
- **Contracts:** every matter now includes `clientId`, which is `null` when no client is linked. The create body accepts an optional `clientId`. The update body accepts `clientId`, and `null` unlinks the client. A `clientId` that isn't a UUID gets a 400, as does a non-UUID `?clientId=` on the list.
- **Client check:** the service looks the client up within the same firm. If it isn't found, it answers 404 `Client not found` and the matter is not created or changed.
- **List filter:** `GET /api/matters?clientId=<id>` returns only that client's matters. It works together with `status` and with pagination.
- **Web:** I only added `clientId: null` to the MSW mock handlers so the app still compiles and its tests pass.
- **Tests:** the new route tests cover linking, filtering, filter plus `status`, filter plus pagination, unlinking, the 404 cases and the 400 cases. A new repository test covers storing and filtering by `clientId`. I didn't add a service-level test.

Deleting a client does not unlink its matters. They keep the old `clientId`. You didn't ask for this, so I left it alone, but you may want to decide what should happen there.
