`POST /api/clients/import` is in and behaves as you specified. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **Where the code is:** the CSV parser is in `clients.csv.ts`. The import logic is `importClients` in `clients.service.ts`, and the route is in `clients.routes.ts`. The request and response schemas are in the contracts package.
- **Audit rows:** each imported client gets the same `create` audit row as `POST /api/clients`. All inserts and audit rows share one transaction, so a failure while saving keeps nothing.
- **Body size limit:** I raised the app's JSON body limit from Express's 100 KB default to 5 MB in `app.ts`. Without that, a CSV near the 1,000,000-character maximum would have been refused. This applies to every route, not just the import.
- **Whitespace-only lines:** I treat them as blank and skip them, not as rows with the wrong number of columns. Your spec only said "blank lines", so say if you want them rejected instead.
- **Whitespace-only phone cell:** a cell containing only spaces is rejected as `Invalid phone`. Only a truly empty cell means no phone.
- **Repeated or extra header columns:** if a column name repeats, the first one is used. Extra columns beyond `name`, `email` and `phone` are allowed and ignored.
- **Tests added:** a parser unit test (`clients.csv.test.ts`), service tests (`clients.service.test.ts`) and route tests (`clients.routes.test.ts`). They cover valid and rejected rows, the header error, the 1,001-row limit, rollback on a save failure, and viewers getting 403.

I added no repository test because the repository is unchanged.
