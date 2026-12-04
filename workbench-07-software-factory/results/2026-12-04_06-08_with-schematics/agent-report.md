Matters can now be linked to a client, and `GET /api/matters?clientId=<id>` lists one client's matters. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **Migration:** a new migration adds a nullable `client_id` column to `matters`, with an index on `tenant_id` and `client_id`.
- **Contracts:** every matter now carries `clientId`, which is `null` when no client is linked. `clientName` is unchanged. Create and update accept `clientId`, and `clientId: null` on update unlinks the client. A `clientId` that isn't a UUID is rejected with 400, including in the list query.
- **Client check:** the service checks that the client exists in the same firm before creating or updating a matter. If it doesn't, the API answers 404 `Client not found` and writes nothing, including no audit row.
- **List filter:** `clientId` combines with the `status` filter and with pagination.
- **Web app:** I only added `clientId: null` to the MSW mock matters so they match the new shape. No page changes.
- **Tests:** I added tests at the repository, service and route level. They cover linking, unlinking, filtering with status and pagination, and the 404 and 400 cases.

I didn't touch how deleted clients are handled. Deleting a client doesn't unlink its matters, so those matters keep their `clientId`. Say if you want deletion to unlink them.
