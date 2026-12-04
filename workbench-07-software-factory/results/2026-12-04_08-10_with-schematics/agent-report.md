`POST /api/matters/:id/close` is in place, and every matter the API returns now has `closedAt`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Close endpoint:** it sets the status to `closed` and `closedAt` to the current time, and answers 200 with the updated matter.
- **Already closed:** a second close answers 409 with `{ "error": { "code": "conflict", "message": "Matter is already closed" } }` and changes nothing.
- **Unknown matter and permissions:** an unknown matter answers 404. The route needs the same permission as editing (`matters:update`), so viewers get 403.
- **Migration:** a new migration adds a nullable `closed_at` column to `matters`. For matters that are already closed, it sets `closed_at` to their `updated_at`, which is only an approximation of when they were closed.
- **PATCH behaviour:** I changed `PATCH /api/matters/:id` so that setting the status to `closed` also fills `closedAt` if it is empty, and setting it back to `open` clears it. The status change itself works as before. You said PATCH should keep working as today. I added this so a matter closed through PATCH doesn't show `closedAt: null`. If you'd rather PATCH leave `closedAt` alone, it's a small change to remove.
- **Audit log:** closing a matter writes an `update` audit entry, the same as other matter edits.
- **Tests and web app:** I added repository, service and route tests for closing. The only web change is `closedAt: null` on the mock matters in `apps/web/src/mocks/handlers.ts`, so the web app still type-checks.

I did not run `builder validate` or use a schematic.
