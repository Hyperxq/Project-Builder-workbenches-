You can now edit a party with `PATCH /api/parties/:id`. `pnpm typecheck`, `pnpm lint`, `pnpm test` and `builder validate` all pass, and the web app is unchanged.

**How it behaves**
- **Fields:** `name`, `role`, `email` and `phone` can be changed, and at least one is required. They follow the same rules as when a party is added, and `phone: null` clears the phone.
- **Response:** 200 with the updated party, in the same shape as the other party endpoints.
- **Errors:** an invalid body or id gets 400 (`validation_error`). An unknown party, or one from another firm, gets 404 `Party not found`. Viewers get 403, and requests with no credentials get 401.
- **Matter can't change:** a body that includes `matterId`, or any other unknown field, is rejected with 400 rather than quietly ignored.
- **Audit:** each edit writes an audit row in the same transaction as the update, as the other modules do.

**What I added**
- **Shared definitions:** `packages/contracts/src/parties.ts` defines the party shape, the add and edit inputs and the list query. The existing party routes now use these instead of their own copies, which doesn't change how they behave.
- **New migration:** it adds `updated_at` and `deleted_at` columns to `parties`. The parties table didn't have them, and the project's standard tenant filter (`scoped()`) needs `deleted_at`. The response doesn't include `updatedAt`, so the shape still matches the other endpoints.
- **Edit endpoint:** a parties repository and service. The new route checks login and permissions first, then calls the service, following the same pattern as Matters.
- **Tests:** 17 new party tests, split across repository, service and routes. `resetDb` now clears `parties` too, and there's a new `createParty` helper.

**Existing problems I left alone** — these are in the older party code, which is outside this change and already listed in `conventions-baseline.json`:
- **No permission checks:** listing, adding and deleting parties only check that the user is logged in, so **viewers can currently add and delete parties**.
- **Database code inside the routes:** those three routes query the database directly instead of going through a repository and service.
- **Hard delete:** deleting a party removes the row instead of marking it deleted.
- **Email in logs:** the party-created log entry includes the email address.
- **Web page:** the parties page fetches data inside the component.

Moving these routes onto the standard pattern would mean viewers get 403 on add and delete, so I'd do it as a separate change if you want it.

I didn't use a Project Builder schematic. The only one available, `resource-slice`, creates a whole new resource, which doesn't fit adding one endpoint to an existing one.
