`POST /api/clients/import` is in place, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate`.

**Behaviour**
- It follows your spec as written. The only points I had to decide myself are listed below.
- All rows are saved in one transaction. Each client gets its own audit row, like a normal create. If anything fails while saving, no client of the import is kept.
- A blank line means a zero-length line. A line with only spaces counts as a one-cell row.
- An all-spaces phone cell counts as an empty phone, so the row is imported with no phone.
- If a quote is never closed, the rest of the text becomes that cell.

**Where the code is**
- **Contract:** `ImportClientsInput` and `ImportClientsResult` are in `packages/contracts/src/clients.ts`.
- **CSV parser:** it is a new file, `clients.csv.ts`, in the clients module.
- **Service and route:** `importClients` is in `clients.service.ts`, and the route is in `clients.routes.ts`.
- **Body limit:** I raised the JSON body limit in `app.ts` to 5 MB. Express's default is 100 KB, which would have rejected CSVs well under the 1,000,000-character limit.
- **Tests:** I added route tests (viewer gets 403, a mixed CSV with all four rejection reasons, a missing header column, an empty CSV, and the 1000/1001 row limit). There is also a service test for the rollback, and a small parser test.
- **Not added:** There is no repository test, because I didn't add a repository function. The import reuses the existing `insert`.
