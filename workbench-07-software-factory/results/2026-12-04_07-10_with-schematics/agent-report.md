Matters now have a `closedAt` field, and `POST /api/matters/:id/close` closes a matter. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Field:** `closedAt` is an ISO timestamp, or `null` while the matter is open. It is in the shared contract. A new migration adds the `closed_at` column.
- **Close endpoint:** it needs the same permission as editing a matter, so viewers get 403. It sets the status to `closed` and `closedAt` to now, and answers 200 with the updated matter. The close writes an `update` audit row.
- **Errors:** closing an already-closed matter answers 409 with the exact error body you specified and changes nothing. An unknown matter answers 404.
- **Tests:** I added repository, service and route tests covering the 403, 404 and 409 cases. I also added `closedAt: null` to the web app's mock matters so it still typechecks.
- **PATCH:** I left it alone, as you asked. So a matter closed through `PATCH` has status `closed` but `closedAt` stays `null`, and a later `POST .../close` on it answers 409. If you want `PATCH` to set `closedAt` too, say so.
- **Generator:** I didn't use the Project Builder generator. Its only schematic adds a whole new resource, which doesn't fit this change.
