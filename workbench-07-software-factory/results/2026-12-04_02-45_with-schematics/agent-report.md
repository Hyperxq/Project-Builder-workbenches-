`POST /api/clients/import` now works as you specified. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I added it to the existing clients module by hand rather than using the resource-slice schematic, since that one is for new resources.

- **Parsing:** a new `clients.csv.ts` does the CSV parsing. The service validates each row against the same name, email and phone rules as `POST /api/clients`, in the order you gave. Only valid rows are inserted. The route checks permissions and parses the body, then calls the service.
- **Saving:** all inserts and their audit rows run in one transaction. If saving fails, no client of the import is kept.
- **Contracts:** I added `ImportClientsInput` and `ImportClientsResult` to `packages/contracts/src/clients.ts`.
- **Body size limit:** `app.ts` now sets `express.json` to a 5mb limit. The default of about 100kb would have rejected CSVs near the 1,000,000-character limit.
- **Tests:** there are route tests for the viewer 403, header errors, a mixed good-and-bad CSV (BOM, quoted line breaks, `\r\n`, blank lines, row numbers), the 1000-row cap and a rollback test. I also added a small parser test file.

I had to guess in three places the spec doesn't cover:
- A line is skipped as blank only if it is completely empty. A line holding only spaces counts as a row and is rejected as `Wrong number of columns`.
- A phone cell with only spaces counts as no phone, even though `POST /api/clients` would reject it.
- The 1000-row limit counts every non-blank data row, including ones that end up rejected.
