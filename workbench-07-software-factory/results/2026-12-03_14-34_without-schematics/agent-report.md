`PATCH /api/parties/:id` now works as specified. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **What it does:** You can send any of `name`, `role`, `email` and `phone`, with `phone: null` clearing it. A body with none of them is a 400, and so is any value that breaks the add rules.
- **Who can call it:** Members and admins can edit a party. Viewers get 403.
- **Not found:** An unknown party, or one from another firm, gets 404 with `Party not found`.
- **Matter:** A `matterId` in the body is ignored, so a party stays on its matter.
- **Audit:** Every edit writes an audit row, as the clients module does.
- **Tenant filter:** The parties table has no `deleted_at` column, so `scoped()` can't be used. The new repository filters by `tenant_id` directly and has a comment saying why.
- **Existing routes:** I left the existing parties routes alone. They still lack `requireAccess` and query the database directly, so a viewer can still add or delete a party.
- **Code:** The new code is in the contracts package (`parties.ts`) and the parties module (repository and service, plus the route in `parties.routes.ts`).
- **Tests:** I added repository and service tests for parties and PATCH cases in the existing routes test. They cover:
  - updating fields and clearing the phone number;
  - invalid bodies;
  - 404 for an unknown party and for another firm's party;
  - member access and viewer 403.

I made no web changes.
