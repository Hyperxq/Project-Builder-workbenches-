`GET /api/time-entries/export?matterId=<id>` now returns the matter's time entries as a CSV file in the format you described. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate` or use any of the pbuilder schematics.

- **Route:** it's in `time-entries.routes.ts`, registered before `/:id` so `export` isn't read as an id. It uses `requireAuth` and `requireAccess('time-entries:read')`, so viewers can export.
- **Validation:** `matterId` is checked by a new `TimeEntryExportQuery` in the contracts package. A missing or non-UUID value gets a 400.
- **Not found:** a matter that doesn't exist in the firm gets a 404 with `Matter not found`. That includes another firm's matter.
- **Order and completeness:** the new repository query `listAllForMatter` returns every entry, not a page. It sorts oldest `workedOn` first, then by creation time.
- **Formatting:** the service builds the CSV. It quotes descriptions containing commas, double quotes or line breaks, and doubles any inner double quotes. Every line ends with `\r\n`, so an empty matter gets just the header line.

I added tests at all three levels:
- **Repository:** ordering and firm scoping.
- **Service:** quoting and the 404.
- **Routes:** headers, ordering, escaping, 30+ entries in one export, the empty matter, 400, 401 and the cross-firm 404.

Descriptions starting with `=`, `+`, `-` or `@` are not specially escaped, so a spreadsheet may read them as formulas. You didn't ask for that, so I left it out.
