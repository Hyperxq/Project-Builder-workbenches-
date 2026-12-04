Matters now carry an optional `clientId`, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass (77 API tests, 7 web tests). `builder validate` reports no findings.

- **Schema:** a new migration, `20261203140000_add_client_id_to_matters.ts`, adds a nullable `client_id` foreign key to `clients` and an index on `(tenant_id, client_id)`. I checked that `down` and `up` both run.
- **Contract:** `clientId` is on the matter response (`null` when unlinked), on create (optional), on update (`null` unlinks), and as an optional list filter. The `clientName` field is unchanged.
- **Tenant check:** the service looks up the client through the tenant-scoped query inside the transaction, before any write. A client of another firm, or a soft-deleted one, gets `404 Client not found` and nothing is created or changed.
- **Validation:** a `clientId` that is not a UUID gets a 400 on create, update and the list query.
- **List:** `GET /api/matters?clientId=` combines with `status` and pagination, and the total counts only that client's matters.
- **Web:** the only change is in the MSW mock handlers, so they still type-check and return `clientId`. The matters page and API client are untouched.

Tests were added to the matters repository, service and route test files, covering the cases above.

Decision for you: if a client is soft-deleted, its existing matters keep their link and still show up under `?clientId=`. I left that alone because the brief didn't cover it. Say if you want those matters hidden or unlinked instead.
