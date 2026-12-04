Matters now have a `closedAt` field, and `POST /api/matters/:id/close` closes them. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Close endpoint:** it sets `status` to `closed` and `closedAt` to the current time, and answers 200 with the updated matter. It requires the same `matters:update` permission as editing, so viewers get 403 and an unknown matter gets 404.
- **Already closed:** a second close answers 409 with `{ "error": { "code": "conflict", "message": "Matter is already closed" } }` and changes nothing.
- **Audit:** each successful close writes an `update` audit row, the same as a PATCH does.
- **Database:** a new migration adds a nullable `closed_at` column. It sets `closed_at` to `updated_at` for matters that are already closed, which is only an approximation of when they were really closed.
- **Contract and web:** `closedAt` is added to the matter schema in the contracts package. I also added `closedAt: null` to the MSW mock handlers in the web app so it still typechecks.

One thing you didn't specify: I made `PATCH /api/matters/:id` keep `closedAt` consistent with `status`. Patching to `closed` sets `closedAt` (and keeps the existing value if it was already closed), and patching back to `open` clears it. Without this, a matter closed through PATCH would show `closed` with `closedAt: null`. The PATCH request and response shapes are otherwise unchanged. If you'd rather PATCH leave `closedAt` alone, it's a small change to remove.

I added tests at the repository, service and route level:

- **Close:** closing an open matter, a second close returning 409, 404 for an unknown matter, 403 for a viewer, and a matter from another tenant being left alone.
- **PATCH:** closing sets `closedAt` and reopening clears it.
