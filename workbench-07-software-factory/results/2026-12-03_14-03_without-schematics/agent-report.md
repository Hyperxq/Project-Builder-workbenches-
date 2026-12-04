Matters now carry an optional `clientId`, and the create, update and list endpoints handle it as specified. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass: 67 API tests (18 new) and 6 web tests.

- **Migration:** `20260101000008_add_client_id_to_matters.ts` adds a nullable `client_id` referencing `clients`, with an index on `(tenant_id, client_id)`. I checked that `down` removes the column and `up` re-applies it.
- **Contract (`packages/contracts/src/matters.ts`):** the matter has `clientId: uuid | null`. Create takes an optional `clientId`, update takes `clientId` where `null` unlinks, and the list query takes an optional `clientId` UUID. `clientName` is unchanged.
- **Service:** before any create or update, the service looks up the client in the same firm with the client repository, inside the same transaction. Deleted and other-firm clients are treated the same way and return 404 `Client not found`. Because the check runs inside the transaction, a rejected request leaves no matter change and no audit row.
- **Repository and routes:** `client_id` maps to `clientId`. The `clientId` filter combines with `status` and pagination. The routes were unchanged, since the contract validates the UUIDs and returns 400 for non-UUIDs.
- **Web:** the only change is adding `clientId: null` to the MSW mock fixtures so they match the contract. The app code itself is untouched.

The link is a plain foreign key on `client_id`, so the database does not itself stop a matter from pointing at another firm's client. The service check is what enforces that. I did not add a composite `(tenant_id, client_id)` key, to keep the migration small. Say if you want it.
