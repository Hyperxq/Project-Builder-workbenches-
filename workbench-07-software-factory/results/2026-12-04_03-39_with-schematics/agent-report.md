`GET /api/time-entries/export?matterId=<id>` now returns the CSV file you described. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I did not run `builder validate`, which the pipeline runs when the session ends.

- **Contract:** I added `TimeEntryExportQuery` to `packages/contracts/src/time-entries.ts`. It requires `matterId` to be a UUID, so a missing or malformed id gives 400.
- **Repository:** `listAllForMatter` returns every entry of the matter, not a page. It is oldest `workedOn` first, then created first, and goes through `scoped()`.
- **Service:** `exportTimeEntriesCsv` builds the CSV. Every line ends with `\r\n`, and a matter with no entries gets only the header. A description with a comma, double quote or line break is wrapped in double quotes, with inner quotes doubled.
- **Missing matter:** a matter that is missing or belongs to another firm gives 404 with `Matter not found`.
- **Route:** `/export` is registered before `/:id` so it isn't read as an id. It uses `requireAuth` and `requireAccess('time-entries:read')`, so viewers can export. It sets the `Content-Type` and `Content-Disposition` headers you specified.
- **Tests:** I added repository, service and route tests. They cover ordering, tenant isolation, quoting, the empty export, the 400 and 404 cases, and viewer access.

I didn't call any of the `pbuilder` tools. I followed the Matters module pattern from `AGENTS.md` by hand.
