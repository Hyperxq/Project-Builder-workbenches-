Matters should be linked to a client, so we can see all the matters of one client.

- Matters get an optional `clientId` (a client id or `null`). Every matter returned by the API includes it, `null` when no client is linked. The existing `clientName` text field stays as it is.
- `POST /api/matters` accepts an optional `clientId`. `PATCH /api/matters/:id` accepts `clientId` too, and `clientId: null` unlinks the client.
- A `clientId` that is not a client of the same firm answers 404 with message `Client not found`, and nothing is created or changed. A `clientId` that is not a UUID answers 400.
- `GET /api/matters?clientId=<id>` lists only the matters linked to that client. It combines with the existing `status` filter and with pagination.

No change in the web app is needed beyond keeping it working.

Add tests. When you are done, `pnpm typecheck`, `pnpm lint` and `pnpm test` pass.
