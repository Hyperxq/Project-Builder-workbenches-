`GET /api/time-entries/export?matterId=<id>` now returns the CSV as you specified. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass. I did not run `builder validate`.

The export is read-only, so it uses the `time-entries:read` permission and viewers can export. The route is registered before `/:id` so `/export` isn't taken as an id. It fetches every entry for the matter, not a page, and checks the matter in the firm first, so another firm's matter gives 404 `Matter not found`.

- **Contract:** `TimeEntryExportQuery` in `packages/contracts/src/time-entries.ts`. A missing or non-UUID `matterId` gives 400.
- **Repository:** `listAllForMatter` in `time-entries.repository.ts`, ordered by `workedOn`, then creation time, then id.
- **Service:** `exportTimeEntriesCsv` in `time-entries.service.ts`. It builds the header and rows and quotes descriptions that contain a comma, a double quote or a line break.
- **Route:** the handler in `time-entries.routes.ts` sets the `Content-Type` and `Content-Disposition` headers.

I added tests at all three levels (repository, service and route). They cover:
- the exact CSV text, including quoting and the `\r\n` endings
- ordering within a day
- the header-only case
- the 400 and 404 responses
- a 120-entry matter, to check the export isn't paged
- another firm getting 404
- viewer access

No web changes.
