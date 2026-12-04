Matters now have a `closedAt`, and `POST /api/matters/:id/close` closes a matter. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I did not run `builder validate`, and I did not use a schematic.

- **Response shape:** every matter the API returns has `closedAt`, an ISO timestamp or `null` while the matter is open.
- **Close endpoint:** it uses the same `matters:update` permission as editing, so viewers get 403. It returns 200 with the updated matter and writes an `update` audit row.
- **Already closed:** a second close answers 409 with `{ "error": { "code": "conflict", "message": "Matter is already closed" } }` and changes nothing.
- **Unknown matter:** it answers 404.
- **PATCH:** I did not touch it, so setting `status` through PATCH works as before. It does not set or clear `closedAt`, so a matter closed that way keeps `closedAt: null`.
- **Migration:** a new migration adds a nullable `closed_at` column to `matters`. For matters that are already closed, it copies their `updated_at` into `closed_at`, which is only an approximation of when they were closed.
- **Web app:** I added `closedAt: null` to the mock matters in `apps/web/src/mocks/handlers.ts` and changed nothing else there.

I added tests for the repository, service and route.
