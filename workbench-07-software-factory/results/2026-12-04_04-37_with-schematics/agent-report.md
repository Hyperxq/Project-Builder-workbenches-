Matters now have a `closedAt` field, and `POST /api/matters/:id/close` closes a matter. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **Closing:** it sets `status` to `closed` and `closedAt` to the current time, and answers 200 with the updated matter. A second close answers 409 with `{ "error": { "code": "conflict", "message": "Matter is already closed" } }` and changes nothing. An unknown matter answers 404. The route uses the same `matters:update` permission as editing, so viewers get 403.
- **`closedAt`:** it is an ISO string, or `null` while the matter is open. Every matter the API returns now includes it.
- **Schema:** a new migration, `20261205000000_add_matters_closed_at.ts`, adds a nullable `closed_at` column.
- **Web app:** I only added `closedAt: null` to the MSW mock matters so the types still compile.
- **Tests:** I added route tests (close, repeat close, 404, viewer 403) and a service test.
- **PATCH:** it is unchanged, so setting `status: "closed"` through `PATCH /api/matters/:id` does not set `closedAt`. A matter closed that way reports `status: "closed"` with `closedAt: null`.

I didn't write a separate repository test for the new close query. The service and route tests exercise it.

I didn't use a Project Builder schematic. This was a change to an existing resource rather than a new one.
