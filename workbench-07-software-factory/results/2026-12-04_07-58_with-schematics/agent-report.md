I added `POST /api/clients/import`. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

It follows your spec, including the 400 for a missing `name` or `email` column and for more than 1000 data rows. The code sits in `clients.service.ts` and `clients.routes.ts`, with a small CSV parser in `csv.ts`. The request and result shapes are in the contracts package.

- **Saving:** all valid rows are saved in one transaction, so a failure while saving keeps none of them. Each created client also gets an audit row, as with `POST /api/clients`.
- **Body size:** I raised the global JSON body limit in `app.ts` from Express's 100 KB default to 5 MB, because a 1,000,000-character CSV would not fit otherwise. This applies to every route, not just the import.
- **Tests:** there are new tests for the parser, the service and the route. They cover rejected rows, line numbers, header validation, the row cap, rollback, viewers getting 403 and a large payload.

I had to choose a few behaviours the spec leaves open:
- **Blank lines before the header:** they are skipped and line numbers stay real, so the header is the first non-blank row and may not be line 1.
- **Whitespace-only phone cell:** it is rejected as `Invalid phone`. Only a completely empty cell means no phone.
- **Whitespace-only line:** it is not treated as blank, so it is rejected as `Wrong number of columns`.

I did not add a repository test, since the import reuses the existing `insert` and adds no new SQL.
