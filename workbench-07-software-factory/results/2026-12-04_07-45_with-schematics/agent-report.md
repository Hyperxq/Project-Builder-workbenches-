I added `GET /api/time-entries/export?matterId=<id>`. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **Format:** the response follows your spec for headers, line endings, quoting, ordering and the header-only empty case.
- **All entries:** the export reads every entry of the matter, not a page.
- **Errors:** a missing or non-UUID `matterId` gives 400. A matter that doesn't exist in the caller's firm gives 404 with `Matter not found`.
- **Access:** the route uses `time-entries:read`, so viewers can export. Entries are read only through the tenant-scoped repository, so a firm only gets its own data.

I put the route before `/:id` so `export` isn't read as an id. The new `TimeEntryExportQuery` is in the contracts package.

I added two route tests:
- **Format test:** checks the exact CSV body, the headers, the same-day ordering, a quoted description and a viewer export.
- **Edge-case test:** covers the empty matter, 400 for a missing or invalid `matterId`, 404 for an unknown matter, and 404 when another firm asks for this matter.

I didn't add separate repository or service tests for the new functions; the route tests cover them.
