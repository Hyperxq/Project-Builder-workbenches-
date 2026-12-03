`PATCH /api/parties/:id` now works as you described. `pnpm typecheck`, `pnpm lint`, `pnpm test` and `builder validate` all pass, with no findings.

- **Contract:** `UpdatePartyInput` is in the new `packages/contracts/src/parties.ts`. It follows the add-party rules, requires at least one field, and accepts `phone: null` to clear the phone.
- **Behaviour:**
  - A valid body returns 200 with the updated party in the same shape as the other party endpoints.
  - If the body includes a `matterId`, it is ignored, so a party's matter can't change.
  - An invalid body returns 400.
  - An unknown party, or one from another firm, returns 404 with `Party not found`.
  - Members and admins can edit, and viewers get 403.
- **Audit:** each edit also writes an audit-log entry, the same way matter updates do.
- **Code layout:** the new code follows the Matters layout, with a repository and a service behind the route.
- **Migration:** the `parties` table had no `deleted_at` column, so the repo's tenant-scoped query helper couldn't be used on it. I added a new migration, `20261203170000_add_parties_deleted_at.ts`, that adds the column. Nothing sets it yet, since deleting a party still removes the row.
- **Tests:** there are new repository and service tests, and PATCH cases in the routes test.

I did not touch the existing list, add and delete party routes. They still don't have `requireAccess`, so a viewer can still add or delete a party; only the new PATCH route is access-checked. Fixing that is a separate change.
