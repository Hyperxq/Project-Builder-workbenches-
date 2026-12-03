Deadlines are in: the API under `/api/deadlines`, a `Deadlines` page in the web app, and tests for both. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass (API 171 tests, web 14). I did not commit.

**What changed**
- **Contract** (`packages/contracts/src/deadlines.ts`): the deadline schemas and types. `dueDate` uses zod's `z.iso.date()`, which rejects `2026-13-40`, `2026-02-29` in a non-leap year, and anything that isn't `YYYY-MM-DD`.
- **Migration** `20260101000012_create_deadlines.ts`: a new table with `tenant_id`, `matter_id`, `due_date` as a real `date` column, and soft delete. Existing migrations are untouched.
- **API module** `modules/deadlines/`: repository, service and routes, following Documents. Roles are `deadlines:read|create|update|delete`, so viewers read, members create and update, and only admins delete. Creating a deadline checks the matter belongs to the same firm, and otherwise answers 404 `Matter not found`. Every write is audited.
- **Web**: `features/deadlines/` (api, queries, page and test), an MSW handler block, and a `Deadlines` entry in the nav in `App.tsx`. The page shows the matter select, the form, and the paginated list with dates as `M/D/YYYY`.
- **Test helper**: `resetDb` now truncates `deadlines`.

**Decisions you may want to check**
- **Dates are read as text.** pg would otherwise return a `date` as a JS `Date`, which shifts by timezone. I read it through `to_char`, and the API tests also pass under a far-offset timezone.
- **PATCH with `matterId` is ignored, not rejected.** This matches Documents: `{ title, matterId }` updates the title and leaves the matter alone. Only `{ matterId }` alone gets a 400, because it leaves no field to change. Parties rejects the extra key instead, so say if you'd rather have that.
- **Same-day ties** are broken by `created_at`, then `id`.
- **After adding a deadline, the list returns to page 1.** Deadlines are sorted by date, so a later date may land on a later page and not show up right away. The test covers this with an early date.
