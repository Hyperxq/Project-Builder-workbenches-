`POST /api/matters/:id/close` now works, and every matter the API returns has `closedAt`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Closing:** it needs the same permission as editing a matter, so viewers get 403. It sets the status to `closed` and `closedAt` to the current time, then answers 200 with the updated matter. An unknown matter answers 404.
- **Already closed:** it answers 409 with the error body you specified and changes nothing. The check and the update are one database statement, so two simultaneous closes can't both succeed.
- **Schema:** a new migration adds a nullable `closed_at` column. It also sets `closedAt` to the last-updated time for matters that are already closed, which is only an approximation of when they were closed.
- **Audit log:** closing writes an `update` audit entry, the same action `PATCH` uses.
- **`PATCH` to `closed`:** I made it set `closedAt` too, so a closed matter never shows `closedAt: null`. Setting it back to `open` clears `closedAt`. The status behaviour itself is unchanged. You didn't ask for this, so say if you'd rather `PATCH` leave `closedAt` alone.
- **Web:** I added `closedAt: null` to the mock matters in `apps/web/src/mocks/handlers.ts` so they match the updated contract. Nothing else changed there.
- **Tests:** I added repository, service and route tests covering the 200, 409, 404 and 403 cases.
