Invoices are added to clients, with the API under `/api/invoices` and an `Invoices` page in the web app. `pnpm typecheck`, `pnpm lint`, `pnpm test` and `builder validate` all pass.

I started from the `resource-slice` schematic, with `client` as the parent, and then edited what it generated to fit your spec.

**API**
- **List:** `GET /api/invoices` requires a UUID `clientId` and answers 400 otherwise. It sorts by latest `issuedOn`, then latest created.
- **Create:** creating an invoice checks the client belongs to the same firm. Otherwise it answers 404 `Client not found`.
- **Validation:** `amountCents` must be a whole number from 1 to 1000000000, and `status` is `draft`, `sent` or `paid`, defaulting to `draft`. A PATCH needs at least one field and cannot change the client.
- **Roles and tenancy:** these work as for matters, following the generated routes and `scoped()` repository.
- **Database:** the new migration adds a foreign key from `invoices.client_id` to `clients.id`, which the generated version didn't have.

**Web**
- **Client select:** it lists clients by name and defaults to the first.
- **Amount:** it is entered in dollars and sent as cents.
- **List:** each invoice is shown as `$1250.50 - sent - issued 4/15/2026`, 10 per page with `Previous`, `Next` and `Page n of m`.
- **Error:** the error text is `Could not load invoices.`

**Tests**
- Repository, service and route tests, covering ordering, validation, roles, cross-firm access and the 404 on a second delete.
- A page test using the MSW handlers.

I did not run `pnpm db:migrate` or `pnpm db:seed`. The API tests ran the new migration against their own test database.
