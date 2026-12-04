Invoices are added to the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, and `builder validate` reports no findings.

I wrote it by hand, copying the Deadlines module, instead of running the `resource-slice` schematic. That schematic can't express the `draft`/`sent`/`paid` status or the 1 to 1000000000 amount range, and it needs a string field that invoices don't have.

- **API:**
  - The four `/api/invoices` routes follow your spec, and the same roles apply as for matters.
  - A `clientId` from another firm answers 404 `Client not found`, and `PATCH` rejects a `clientId`.
  - Invoices are stored in a new `invoices` table, added as a new migration. I added it to `resetDb` for the tests.
  - Each create, update and delete writes an audit row, as the other modules do.
- **Web:**
  - The `Invoices` entry and page match your description, including the `$1250.50 - sent - issued 4/15/2026` format.
  - The amount is converted to cents with `Math.round(Number(amount) * 100)`.
- **Tests:** repository, service and route tests for the API, and a page test for the web app with MSW handlers for invoices.

I didn't add a `GET /api/invoices/:id` route. The service has a `getInvoice` function that the service test uses.
