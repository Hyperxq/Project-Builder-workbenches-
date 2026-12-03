`POST /api/clients/import` is in place and follows your spec. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Parsing:** the CSV parser is in `clients.csv.ts`. It handles the byte order mark, `\r\n`, blank lines, quoted cells with `""` and line breaks inside quotes. `row` is the line where the row starts.
- **Saving:** `importClients` in `clients.service.ts` does the header, row and 1000-row checks. It then saves all valid clients in one transaction, with one audit row per client as `createClient` does. If saving fails, none are kept.
- **Contracts and route:** `ImportClientsInput` and `ImportClientsResult` are in the contracts package, and the route uses `clients:create`, so viewers get 403.
- **Body limit:** express's default 100kb JSON limit would have blocked large CSVs, so `/api/clients/import` now accepts bodies up to 8mb. I left the limit for every other route unchanged.
- **Tests:**
  - A parser unit test.
  - Route tests for rejected rows and their line numbers, the bad header, the 1000 and 1001 row limits, the viewer 403 and an empty `csv`.
  - A service test that forces a database failure to check that nothing is kept.

Two edge cases the spec didn't settle, so check they suit your data:
- **Whitespace-only lines:** only completely empty lines count as blank. A line of just spaces is treated as a row and rejected with `Wrong number of columns`.
- **Whitespace-only phone:** only an empty phone cell means no phone. A phone cell with only spaces is rejected as `Invalid phone`, the same as `POST /api/clients` would.
