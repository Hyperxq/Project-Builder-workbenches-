Matters now carry `closedAt`, and `POST /api/matters/:id/close` is implemented. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass (API 142 tests, web 10).

What changed:

- **Contract:** `closedAt` is an ISO datetime or `null` on every matter.
- **Migration** `20260101000011_add_closed_at_to_matters.ts`: adds a nullable `closed_at` column, with a `down`.
- **Close endpoint:** requires `matters:update`, so admins and members can close and viewers get 403. It answers 200 with the updated matter, or 404 for an unknown matter. Closing an already closed matter answers 409 with the specified envelope and changes nothing.
- **Concurrency:** the close and PATCH paths read the row with `FOR UPDATE` inside their transaction, so two simultaneous closes cannot both succeed.
- **Audit:** a successful close writes an audit row with action `close`.
- **Web:** only the MSW mock matters gained `closedAt: null`, so the existing page keeps parsing responses.

Decisions to check:

- **PATCH and `closedAt`:** I made PATCH keep `closedAt` consistent with status. Setting `status: "closed"` sets it, setting `"open"` clears it, and a closed-to-closed PATCH keeps the original time. Status changes through PATCH still behave as before; the only difference is that the response now carries `closedAt`. If you wanted PATCH to ignore `closedAt` entirely, say so and I'll remove that part.
- **Existing closed matters:** rows closed before this change keep `closedAt: null`, because their close time was never recorded. I did not backfill from `updated_at`, since that would be a guess.

The local Postgres was stopped, so I started the installed PostgreSQL 15 cluster to run the API tests.
