Matters can now be linked to a client, and `GET /api/matters?clientId=<id>` lists one client's matters. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, and `builder validate` reports no findings.

**How it behaves**
- **Every matter** returned by the API now has `clientId`, which is `null` when no client is linked. `clientName` is unchanged.
- **Create and update:** `POST /api/matters` accepts an optional `clientId`. `PATCH /api/matters/:id` accepts one too, and `clientId: null` unlinks the client.
- **Wrong client:** if the client isn't in the same firm, the API answers 404 `Client not found`. That includes clients in another firm and deleted clients. The check runs before the write in the same transaction, so nothing is created, changed or audited.
- **Not a UUID:** a `clientId` that isn't a UUID answers 400, in the body or in the query string.
- **Listing:** the `clientId` filter works together with `status` and with pagination.

**Code changes**
- `packages/contracts/src/matters.ts`: `clientId` added to the matter shape, the create and update inputs, and the list query.
- New migration `20261203150000_add_client_id_to_matters.ts`: a nullable `client_id` column pointing to `clients.id`, plus an index on `(tenant_id, client_id)`. Existing migrations are untouched.
- Matters repository and service: they store and return `clientId`, filter by it, and check the client before saving.
- Web: only the test mocks in `mocks/handlers.ts` changed, to include `clientId`. The UI is unchanged.

**Tests:** I added repository, service and route tests for linking, unlinking, filtering with status and pages, clients from another firm, unknown and deleted clients (including that nothing is written), and invalid UUIDs.

**Decision for you:** deleting a client doesn't unlink its matters. They keep the old `clientId`, and the `?clientId=` filter still lists them. The request didn't cover this case; if you'd rather deleting a client clear or block the link, that's a small follow-up.

I wrote the changes by hand. The project's only code generator creates new resources, and this task changes an existing one.
