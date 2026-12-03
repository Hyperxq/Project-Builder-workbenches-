Parties can now be edited with `PATCH /api/parties/:id`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass (API 124 tests, up from 98; web 10).

**Behaviour**
- Body accepts `name`, `role`, `email` and `phone`, at least one of them. `phone: null` clears it. Validation uses the same rules as create, now defined once in `packages/contracts/src/parties.ts`.
- 200 returns the updated party in the same shape as the other party endpoints.
- Invalid body → 400. Unknown party, or one from another firm → 404 `Party not found`. Malformed id → 400.
- `members` and `admins` can edit; `viewers` get 403.
- Each edit writes an `audit_log` row (`entity: party`) in the same transaction.

**Decisions to check**
- **`matterId` in the body is rejected with 400**, not silently ignored, so a client can't think it moved a party. The consequence is that a client sending back a full party object (with `id`, `createdAt`, etc.) will get 400. The web app doesn't do this today.
- **Migration `20260101000010`** adds `updated_at` and `deleted_at` to `parties`. The `scoped()` helper (V4) filters on `deleted_at`, and the parties table predated the convention. Existing rows are unaffected, and the existing hard delete is unchanged.

**New files:** `parties.repository.ts`, `parties.service.ts`, `parties.repository.test.ts`, `parties.service.test.ts`, the contract file and the migration. The route tests are extended with PATCH cases.

**Existing issues I left alone** (out of scope, worth a follow-up):
- The existing `GET`, `POST` and `DELETE` party routes have no `requireAccess`, so viewers can currently create and delete parties. They also query `db('parties')` directly, which breaks V1 and V4. Only the new PATCH follows the layered pattern.
