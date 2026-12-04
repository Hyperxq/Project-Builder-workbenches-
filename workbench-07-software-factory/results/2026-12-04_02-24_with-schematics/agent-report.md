Matters now have a `closedAt` field, and `POST /api/matters/:id/close` closes them. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **`closedAt`:** every matter the API returns carries it, as an ISO timestamp or `null` while the matter is open. I added a new migration for the column, `20261204050000_add_matters_closed_at.ts`. I also added `closedAt: null` to the web app's mock matters so the shared type still checks.
- **Close endpoint:** it sets the status to `closed` and `closedAt` to the current time, then answers 200 with the updated matter. An unknown matter answers 404, and a matter that is already closed answers 409 with the error body you specified and changes nothing. Closing needs the `matters:update` permission, so viewers get 403. Each close also writes an `update` row to the audit log.
- **PATCH:** I left it as it was. Setting `status: "closed"` through `PATCH` still works, but it doesn't set `closedAt`. A matter closed that way will show `closedAt: null`. If you want `PATCH` to stamp the time too, say so.

I added tests at all three layers: repository, service and routes. They cover the close, the 409, the 404 and the viewer 403.

I didn't run `builder validate`, so I haven't seen its findings.
