`POST /api/clients/import` is in place and follows the spec you gave. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate`, and I didn't use the pbuilder schematics.

- **Contracts:** the request and response shapes are in `packages/contracts/src/clients.ts`.
- **CSV parsing:** it lives in a new `clients.csv.ts`. It handles the BOM, `\r\n` line ends, blank lines, quoted cells and line numbers.
- **Import:** `importClients` in the clients service validates each row with the same field rules as `POST /api/clients`.
- **Saving:** valid rows are inserted in a single transaction with one audit entry each. If saving fails, none of the import is kept.
- **Route:** `POST /import` uses `clients:create`, so viewers get 403.
- **Body limit:** I raised the express JSON body limit in `app.ts` to 8mb. The default 100kb would have rejected CSVs near the 1,000,000-character maximum. This applies to every route, not just this one.
- **Phone cells:** a phone cell that is only spaces counts as empty, so the client gets no phone.
- **Row limit:** the 1000-row limit counts every non-blank data row, including rows that would be rejected.
- **Tests:** I added tests for the parser, the route and the service.
  - **Route tests:** a mixed import, a bad header, 1001 rows versus 1000 rows, an empty `csv` and the viewer 403.
  - **Service test:** a failed save leaves no clients behind.

I didn't add a repository test, because the import reuses the existing `insert`.
