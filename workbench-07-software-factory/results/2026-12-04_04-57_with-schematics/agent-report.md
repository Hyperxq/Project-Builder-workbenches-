`POST /api/clients/import` is in place. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Placement:** the route is in `clients.routes.ts` and needs `clients:create`, so viewers get 403. The logic is in `importClients` in `clients.service.ts`, with a standalone CSV parser in `csv.ts`. The request and response schemas are in `packages/contracts/src/clients.ts`.
- **Saving:** all valid rows are inserted in one transaction, each with its own audit row like a normal create. If saving fails, no client from the import is kept.
- **Body size limit:** I raised the JSON body limit in `app.ts` from Express's 100 KB default to 8 MB, otherwise a 1,000,000-character `csv` would be refused. This applies to every route, not just the import.
- **Quote edge cases:** a lone `\r` is treated as ordinary text, since only `\n` and `\r\n` end a line. An unterminated quote runs to the end of the text.
- **Header and blank lines:** an empty or all-blank CSV gets the same 400 header error. If blank lines come first, the header is the first non-blank line and row numbers stay true line numbers. If a header column name appears twice, the first one is used.
- **Phone:** a whitespace-only phone cell counts as empty and gives no phone.

Tests cover the parser (`csv.test.ts`), the route and the service:

- a mixed import with every rejection reason, in order
- the bad-header 400
- the 1000-row limit
- an empty CSV
- the viewer 403
- audit rows for imported clients

I did not add a test that forces a database failure mid-import to check the rollback.
