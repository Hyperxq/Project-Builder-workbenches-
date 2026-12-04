Matters can now be closed, and every matter the API returns includes `closedAt`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass (112 API tests, 9 web tests), and `builder validate` reports no findings.

**What was added**
- **`closedAt`**: added to the shared matter shape. It's an ISO timestamp, or `null` while the matter is open, and is stored in a new `closed_at` column added by a new migration.
- **`POST /api/matters/:id/close`**: sets the status to `closed`, records the current time and answers 200 with the updated matter.
  - A matter that is already closed gets 409 with `{ "error": { "code": "conflict", "message": "Matter is already closed" } }` and nothing changes.
  - Unknown, deleted or other-tenant matters get 404, and an id that isn't a valid UUID gets 400.
  - It uses the same permission as editing (`matters:update`), so viewers get 403.
  - Two close requests arriving at the same moment can't both succeed: only one gets 200.
  - Closing writes an audit entry recorded as an update, the same as editing a matter.
- **Web app**: the only change is adding `closedAt: null` to the test mock data so the pages keep working.

**Decisions for you to check**
- **`PATCH` also keeps `closedAt` up to date.** The status change itself works as before. But if `PATCH` sets the status to `closed`, `closedAt` is filled in (and stays the same if the matter was already closed). If it sets the status back to `open`, `closedAt` is cleared. Without this, a matter closed through `PATCH` would show as closed with no close time. The catch is that the close endpoint can then reopen nothing: reopening is only possible through `PATCH`, and a reopened matter can be closed again.
- **Matters that were already closed get an estimated date.** The migration sets their `closedAt` to their last update time, because the real closing time was never recorded. Tell me if you'd rather leave those as `null`.

Tests for the new behaviour, including the permission checks and the existing `PATCH` path, are in the matters repository, service and route test files. The project's code generator only creates whole new resources, so I wrote this change by hand.
