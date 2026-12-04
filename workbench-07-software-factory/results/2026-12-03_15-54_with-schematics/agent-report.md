`POST /api/clients/import` is in place and follows your spec. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

I wrote it by hand rather than running a Project Builder schematic. I didn't open the schematic catalogue, so I can't say whether one would have fitted.

- **Parser:** `modules/clients/csv.ts` is a CSV parser.
- **Service:** `importClients` in `clients.service.ts` validates each row and saves the valid ones in a single transaction, with one audit row per client. If any save fails, no client of the import is kept.
- **Contracts and route:** the request and response shapes are in the contracts package. The route uses the same `clients:create` permission as creating a client, so viewers get 403.
- **Tests:**
  - `csv.test.ts` covers the parser.
  - New route tests cover the main import, rejected rows, bad headers, the 1000-row limit, body validation and the viewer 403.
  - A new service test checks the audit rows and that a failed save keeps nothing.

Your spec didn't cover these cases, so I chose:
- A phone cell that is only spaces counts as no phone.
- A line made only of spaces is not blank, so it is rejected as `Wrong number of columns`.
- The 1000-row limit counts every data row, including rejected ones, but not blank lines.
- If the header repeats a column name, the first one is used.
