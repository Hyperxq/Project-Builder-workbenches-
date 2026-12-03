`POST /api/clients/import` is in place and follows your spec. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reported no findings.

How it behaves in the places the spec left open:
- **Body limit:** I raised the global `express.json` limit to 10mb in `app.ts`, because the default 100kb would cut off CSVs near the 1,000,000-character maximum. This applies to every route, not just this one.
- **Audit rows:** each imported client gets its own audit row, like a normal create, and the whole import runs in one transaction. If saving fails, no client from the import is kept.
- **Phone:** a phone cell that is empty or only spaces means no phone, and a missing `phone` column does the same.
- **Row cap and header:** the 1000-row cap counts data rows only (the header and blank lines don't count). Duplicate emails are not checked.
- **Line numbers:** a row's `row` value is the line where it starts, so a quoted cell containing a line break pushes later rows down correctly.

The new CSV parser is in `modules/clients/csv.ts`. I added the request and response schemas to `packages/contracts/src/clients.ts`, and the route and the `importClients` service function in the existing clients files.

I added tests for the parser, the service and the route. They cover quoted cells, the rejection reasons, a bad header, more than 1000 rows, a viewer getting 403, and rollback when saving fails.
