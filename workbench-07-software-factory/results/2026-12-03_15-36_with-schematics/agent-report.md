`POST /api/matters/:id/close` now works, and every matter the API returns carries `closedAt`. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **Close endpoint:** closing sets the status to `closed` and `closedAt` to now, and answers 200 with the updated matter. A matter that is already closed answers 409 with the exact error body you specified and is left unchanged. An unknown matter answers 404. Viewers get 403, because the route requires `matters:update`, the same as editing.
- **`closedAt`:** it is an ISO string, or `null` while the matter is open. It comes from a new nullable `closed_at` column, added in a new migration (`20261203180000_add_matters_closed_at.ts`).
- **PATCH:** `PATCH /api/matters/:id` is unchanged. Setting `status: "closed"` through it does not set `closedAt`, so a matter closed that way still shows `closedAt: null`. Say if you want PATCH to stamp it too.
- **Audit:** a successful close writes an `update` audit row for the matter, the same action a PATCH records.
- **Web app:** I didn't change any component. I only added `closedAt: null` to the mock matters in `apps/web/src/mocks/handlers.ts` so they match the new contract.
- **Tests:** there is one new test each for the repository, service and routes. They cover closing a matter, closing it twice (409), an unknown matter (404), a viewer (403), and `closedAt` staying the same after the second attempt.
