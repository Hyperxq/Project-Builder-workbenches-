Invoices are in. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the `resource-slice` schematic with `client` as the parent, then edited its output to match your spec. It generated the migration, repository, service, routes, contracts, web feature, MSW handlers, nav entry and tests.

**API**
- **Validation:** `amountCents` is an integer from 1 to 1000000000. `status` is `draft`, `sent` or `paid`, defaulting to `draft`. `issuedOn` is a `YYYY-MM-DD` date.
- **List:** `clientId` is required and must be a UUID, otherwise the answer is 400. Results are ordered by `issuedOn` descending, then by creation time descending.
- **Create:** a client from another firm answers 404 with `Client not found`.
- **Patch:** `clientId` is not accepted, so the client cannot change.
- **Auth:** the routes follow the same role rules as matters. Create, update and delete are audited, and delete is a soft delete.
- **Tests:** repository, service and route tests cover ordering, validation, roles, tenant isolation, the 404s and the double delete.

**Web**
- **Page:** the Invoices page has the `Client` select, the form (`Amount` in dollars, converted to cents on submit; `Issued on`; `Status`) and the `Add invoice` button.
- **List:** the list shows lines like `$1250.50 - sent - issued 4/15/2026`. It is paginated 10 per page with `Previous`, `Next` and `Page n of m`, and shows `Could not load invoices.` on failure.
- **Tests:** page tests cover listing, pagination, a client with no invoices, adding an invoice and the error case.

The `invoices` migration is new and I didn't run it against a real database outside the API tests. It adds no foreign key from `invoices.client_id` to `clients`. I left that out because the time entries migration doesn't have one either, so the client check happens in the service.
