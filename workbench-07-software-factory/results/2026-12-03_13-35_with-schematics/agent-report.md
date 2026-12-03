`PATCH /api/parties/:id` is in place and `pnpm typecheck`, `pnpm lint` and `pnpm test` pass. `builder validate` reports no findings.

- **Behaviour:** it takes any of `name`, `role`, `email` and `phone`, at least one, and `phone: null` clears the phone. The validation rules are the same as when a party is added. It returns 200 with the updated party in the same shape as the other party endpoints. `matterId` is not accepted in the body, so a party's matter can't change.
- **Errors and access:** an invalid body returns 400. An unknown party, or one from another firm, returns 404 with `Party not found`. Members and admins can edit, and viewers get 403.
- **Audit:** each edit also writes an `update` audit row for the party, as matters do.
- **Migration:** the `parties` table had no `deleted_at` or `updated_at` columns, which the tenant-scoping helper requires. I added a new migration, `20261203150000_add_parties_soft_delete.ts`, with both columns.
- **Existing endpoints:** I left the list, add and delete party endpoints as they were. They still query the database directly in the route file and don't use `requireAccess`. Only the new PATCH follows the repository, service and route layout.
- **Tests:** repository, service and route tests cover the update, the validation errors, the 404 cases, tenant isolation and the role checks.
- **Web app:** nothing changed there.

The new code is in `packages/contracts/src/parties.ts` and `apps/api/src/modules/parties/`.
