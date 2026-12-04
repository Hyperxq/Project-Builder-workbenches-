`POST /api/clients/import` is in place and behaves as specified. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **Where it lives:** a small CSV parser in `modules/clients/csv.ts`, `importClients` in `clients.service.ts`, and the route in `clients.routes.ts`. The two import schemas are in `packages/contracts/src/clients.ts`.
- **Validation:** each row is checked with the same field rules as `POST /api/clients`, in the order name, email, phone.
- **Saving:** valid rows are saved in one transaction, so any failure keeps none of them. I write one audit entry per client, as single creates do.
- **Body size limit:** Express's default JSON body limit is 100kb, which is too small for a 1,000,000-character CSV. I added a 5mb limit for this path only in `app.ts`.
- **Tests:** a parser unit test, route tests (mixed valid and rejected rows, bad header, over 1000 rows, viewer 403) and a service test for the rollback.

Two behaviours the spec doesn't settle:
- A blank line means a completely empty line. A line of only spaces is not skipped and is rejected as `Wrong number of columns`.
- A phone cell that is only spaces counts as empty, so the client is created without a phone.
