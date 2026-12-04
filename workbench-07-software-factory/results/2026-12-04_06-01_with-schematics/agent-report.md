`POST /api/clients/import` is in place and follows your spec. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I did not use the pbuilder tools.

- **Where the code is:** the CSV parser is in `apps/api/src/modules/clients/csv.ts`. The import logic is `importClients` in `clients.service.ts`. The route sits next to `POST /api/clients` and needs `clients:create`, so viewers get 403. The request and response schemas are in `packages/contracts/src/clients.ts`.
- **Saving:** valid rows are saved in one transaction, with one audit row per client created. If saving fails, none of them are kept.
- **Request size:** I raised the global `express.json` limit in `app.ts` to 10mb. The default is 100kb, which would have blocked a 1,000,000-character CSV. This applies to every route, not just the import.
- **Tests:** I added `csv.test.ts` for the parser, and tests in the existing clients service and routes test files. They cover rejected rows, the bad-header 400, the 1,001-row 400 with nothing created, viewer 403, and an empty `csv` getting 400.

Calls I made where the spec was silent:

- **Whitespace-only phone:** a phone cell that is only spaces is rejected as `Invalid phone`. Only a truly empty cell means no phone.
- **Row limit:** the 1000-row limit counts every non-blank data row, including ones that would be rejected.
- **Blank lines:** a blank line is a line with nothing on it.
- **Unclosed quote:** the cell runs to the end of the text instead of failing.

I did not add a repository-level test, because the repository has no new function. The import reuses the existing `insert`.
