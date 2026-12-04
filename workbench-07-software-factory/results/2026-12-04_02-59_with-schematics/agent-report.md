Matters now have `closedAt`, and `POST /api/matters/:id/close` closes a matter. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **`closedAt`:** every matter the API returns now has `closedAt`, an ISO timestamp or `null` while the matter is open. I added a nullable `closed_at` column in a new migration and updated the shared `Matter` contract. I also added `closedAt: null` to the web mock handlers so the web app still typechecks.
- **Close endpoint:** the route uses `matters:update`, so viewers get 403. It sets the status to `closed` and `closedAt` to the current time, and answers 200 with the updated matter. An unknown matter gets 404.
- **Already closed:** the request answers 409 with the exact error body you specified and changes nothing. The check happens in the database update itself, so two simultaneous close requests can't both succeed.
- **Audit log:** closing writes an `update` audit row, the same as a PATCH.
- **`PATCH` status:** it works as before, so patching a matter to `closed` does not set `closedAt`. A matter closed that way will show `status: "closed"` with `closedAt: null`. I left it alone because you asked for PATCH to keep working as it does today. Setting `closedAt` there too would be a small change if you want it.
- **Tests:** I added repository, service and route tests. They cover the 200, 403, 404 and 409 cases, that a repeat close leaves `closedAt` unchanged, and that closing is scoped to the tenant.

I wrote the code by hand rather than running a Project Builder schematic, since a custom close action didn't look like a repeated pattern. I didn't open the schematic list to check.
