`POST /api/clients/import` is in place and follows your spec. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I did not run `builder validate`.

- **Where the code is:** the request and response schemas are in `packages/contracts/src/clients.ts`. The CSV parser is in the new `clients.csv.ts`, and `importClients` is in `clients.service.ts`. The route uses `clients:create`, so viewers get 403.
- **All or nothing:** all valid rows are inserted in one transaction, each with its audit record. If saving fails, none of the import is kept.
- **Request size:** I raised the Express JSON body limit to 8mb in `app.ts`. The default 100kb would have blocked CSVs near the 1,000,000-character maximum.
- **Row limit:** the 1000-row limit counts every non-blank data row, rejected ones included.
- **Phone cell:** a phone cell with only spaces counts as empty, so the client gets no phone.
- **Malformed quotes:** a quote only opens a quoted cell at the start of the cell. Text after the closing quote is kept as part of the cell, and an unterminated quote runs to the end of the text.
- **Tests:** I added tests in the existing service and route test files. They cover the BOM, CRLF, quoted commas and line breaks, line numbers, each rejection reason, the header error, the row limit, the audit rows, the 403 for viewers and the 400 for an empty body.
- **Not added:** there is no separate test for the CSV parser, and I added no repository test because the repository is unchanged.
