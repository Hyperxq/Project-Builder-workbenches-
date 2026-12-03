I added `GET /api/time-entries/export?matterId=<id>`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Response:** it returns the CSV with the `Content-Type` and `Content-Disposition` headers you specified. The header line comes first, then one line per entry. Entries are sorted oldest `workedOn` first, then by creation order. Every line ends with `\r\n`.
- **Quoting:** a description is quoted if it contains a comma, double quote or line break (`\n` or `\r`). Quotes inside it are doubled.
- **Size:** the export reads every entry of the matter in one query, so it isn't paged. A matter with no entries returns just the header line.
- **Validation and access:**
  - A missing or non-UUID `matterId` returns 400.
  - A matter that doesn't exist in the caller's firm returns 404 with `Matter not found`. That covers another firm's matter too.
  - Anyone with `time-entries:read` can export, viewers included.
- **Code:** the new query schema is in `packages/contracts/src/time-entries.ts`. The sorted read is in the repository, and the CSV building is in the service. The route is registered before `/:id` and goes through `requireAuth` and `requireAccess` like the others.
- **Tests:** I added repository, service and route tests. They cover quoting, ordering, an empty matter, 30 entries (more than a page), 400, 404, 401, viewer access and cross-firm isolation.

I didn't add any protection for descriptions that start with `=`, `+`, `-` or `@`. Excel may treat those as formulas when accounting opens the file. Say if you want that handled.
