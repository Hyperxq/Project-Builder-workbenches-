I added `POST /api/clients/import`, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

It follows the spec: 200 with `{ created, rejected }`, 400 `validation_error` for a bad header, 403 for viewers.

Choices I made where the spec was silent:
- **Body size:** Express's default JSON limit is 100kb, so a 1,000,000-character CSV would have failed. I gave only `/api/clients/import` a 5mb limit in `app.ts`. Every other route keeps the default.
- **Atomic save:** the import runs in a single transaction, and each created client gets an audit row like `POST /api/clients`. If any insert or audit write fails, no client from the import is kept.
- **Row limit:** the 1000-row limit counts every non-blank data row, rejected ones included.
- **Phone cell:** an empty phone cell means no phone. A cell of only spaces is rejected as `Invalid phone`, the same as `POST /api/clients`.
- **Quote handling:** a double quote only opens a quoted cell at the start of a cell. A quote in the middle of a cell is kept as a literal character.
- **Line numbers:** `row` is the real line in the text where the row starts. If the CSV has blank lines before the header, the header is not line 1.

The CSV parser is in `modules/clients/csv.ts`, the import logic is `importClients` in the clients service, and the request and response schemas are in `packages/contracts/src/clients.ts`.

Tests are in `clients.routes.test.ts` (roles, mixed valid and rejected rows, header and row-limit errors, a ~900,000-character cell), `clients.service.test.ts` (rollback, audit rows) and a new `csv.test.ts`. I didn't add a separate repository test, since the import reuses the existing insert.
