`POST /api/matters/:id/close` now works and every matter returned by the API carries `closedAt`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Closing:** it sets the status to `closed` and `closedAt` to the current time, then answers 200 with the updated matter.
- **Already closed:** it answers 409 with the error body you specified and changes nothing. The close is a single conditional update, so two simultaneous closes can't both succeed.
- **Unknown matter and permissions:** an unknown matter answers 404. Closing uses the `matters:update` permission, so viewers get 403.
- **Audit and migration:** closing writes an `update` audit entry. A new migration adds the `closed_at` column. For matters already closed, it fills `closedAt` with their last `updated_at`, which is only an estimate of when they were closed.
- **PATCH (my decision):** the status change itself works as before. I also made PATCH keep `closedAt` consistent. Patching to `closed` sets `closedAt` if it was empty and never overwrites an existing one. Patching back to `open` clears it. Without that, a matter closed through PATCH would show `closedAt: null`. If you'd rather PATCH leave `closedAt` alone, it's a two-line change in `matters.repository.ts`.
- **Web app:** I only added `closedAt: null` to the mock matters in `mocks/handlers.ts` so it keeps typechecking.
- **Tests:** I added tests at the repository, service and route level. They cover close, the second close giving 409, 404, 403, and `closedAt` staying consistent under PATCH.
