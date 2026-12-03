Deadlines are in place end to end: the API under `/api/deadlines`, a migration, and a Deadlines page in the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass (183 API tests, 20 web tests), and `builder validate` reports no findings.

- **Contract** (`packages/contracts/src/deadlines.ts`): `dueDate` uses Zod's `z.iso.date()`, which rejects `2026-13-40`, `2026-02-29` in a non-leap year, and anything not written `YYYY-MM-DD`. `title` is trimmed, then 1 to 200 characters.
- **Migration** (`20261203180000_create_deadlines.ts`): a new `deadlines` table with a `date` column and soft delete. The existing migrations are untouched.
- **API**: the module follows the Matters and Documents layout, and every read and write goes through `scoped()`. `dueDate` is read back with `to_char`, so no timezone can shift the day. The list is ordered by due date, then creation time. A `matterId` from another firm returns 404 `Matter not found`. PATCH ignores `matterId`, so the matter cannot change. Roles follow the usual verbs, so only admins can delete. Audit rows are written for create, update and delete.
- **Web**: a `Deadlines` nav entry and page with the matter select, the form, the paginated list (10 per page) and the error message. Dates display as `3/7/2026`.
- **Tests**: repository, service and route tests for the API, and a page test with MSW handlers for the web. The page test also covers the date formatter.

I did not use the `resource-slice` schematic. Its generated slice wouldn't cover the required ordering or the matter-not-found rule without heavy edits, so I followed the Documents module by hand.
