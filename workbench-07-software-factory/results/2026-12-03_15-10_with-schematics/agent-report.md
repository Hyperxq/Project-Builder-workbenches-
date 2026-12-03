`GET /api/time-entries/export?matterId=<id>` now returns the CSV as specified. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I did not run `builder validate`.

- **Routes:** `/export` is registered before `/:id`, so it isn't taken for an id.
- **Auth:** it uses `requireAuth` and `requireAccess('time-entries:read')`, so viewers can export.
- **Errors:** a missing or non-UUID `matterId` gives 400. A matter that doesn't exist, or belongs to another firm, gives 404 `Matter not found`.
- **Contract:** I added `TimeEntryExportQuery` to `packages/contracts/src/time-entries.ts`.
- **Repository:** `listAllForMatter` reads every entry of the matter in one query, oldest `workedOn` first, then oldest `created_at`. It goes through `scoped()`, so deleted entries are left out.
- **CSV building:** `exportTimeEntriesCsv` in the service ends every line with `\r\n` and quotes a description that has a comma, double quote or line break.
- **Route tests:**
  - ordering and quoting, including a viewer exporting;
  - header-only output for an empty matter;
  - an export of more than one page of entries (30);
  - 400 and 404 cases, including another firm's matter.
- **Service test:** one test covers the escaping and the unknown-matter case. I didn't add a separate repository test for `listAllForMatter`; the route tests exercise it.
