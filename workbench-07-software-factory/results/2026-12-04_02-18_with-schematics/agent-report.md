Matters now have an optional `clientId`, and all four API behaviours you listed are in place. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **Schema:** a new migration adds a nullable `client_id` column to `matters`, referencing `clients`. I left existing migrations alone.
- **Responses:** every matter returned by the API includes `clientId`, which is `null` when no client is linked. `clientName` is unchanged.
- **Create and update:** `POST /api/matters` and `PATCH /api/matters/:id` accept `clientId`, and `clientId: null` on a PATCH unlinks the client. An unknown or other-firm client gives 404 `Client not found`, and nothing is created or changed. A `clientId` that isn't a UUID gives 400.
- **Filter:** `GET /api/matters?clientId=<id>` lists only that client's matters. I tested it together with the `status` filter and with pagination. A non-UUID `clientId` in the query also gives 400.

The existing web mock handlers needed `clientId: null` to typecheck, so I added it there. I made no other web changes.

The new route tests cover linking, filtering, unlinking, and the 404 and 400 cases. I added them to `matters.routes.test.ts` only, so there are no new repository or service tests.
