Matters now have a `closedAt` field, and `POST /api/matters/:id/close` is in place. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **`closedAt` on every matter:** it is an ISO timestamp, or `null` while the matter is open. It comes from a new migration, `20261204070000_add_matters_closed_at.ts`, which also sets `closedAt` to `updated_at` for matters that are already closed. That date is only an estimate for them, since the real close time was never stored.
- **Closing:** the route sets the status to `closed` and `closedAt` to now, and answers 200 with the updated matter. It checks the same `matters:update` permission as editing, so viewers get 403. An unknown matter gets 404.
- **Already closed:** a second close answers 409 with `{ "error": { "code": "conflict", "message": "Matter is already closed" } }` and changes nothing.
- **Closing is atomic:** the update only touches matters that are still open, so two simultaneous closes can't both succeed.
- **Audit log:** a close writes one `update` audit row, the same action `PATCH` uses.
- **One addition you didn't ask for:** `PATCH` with `status: "closed"` now also sets `closedAt`. If the matter already had a `closedAt`, `PATCH` keeps it. `PATCH` with `status: "open"` clears it. Without this, a matter closed through `PATCH` would show `closed` with `closedAt: null`. The status changes themselves work as before.
- **Web:** the only web change is adding `closedAt: null` to the mock matters in `mocks/handlers.ts`, so the web app still typechecks.

I added tests at the repository, service and route level. They cover a successful close, the 409 on a second close, the 403 for viewers, the 404 for an unknown matter, and that a second close leaves `closedAt` unchanged.
