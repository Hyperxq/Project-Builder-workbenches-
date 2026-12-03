Invoices are in, API and web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the `resource-slice` schematic, then changed the generated code to match your spec. The schematic has no enum or min/max field types and needs a required string field, so I generated with a placeholder `status:string` and reworked it by hand.

- **Database:** a new migration creates `invoices`. `client_id` has a foreign key to `clients`, and `status` defaults to `draft`.
- **API:** list, create, update and delete work as you described.
  - `GET /api/invoices` returns 400 without a UUID `clientId`.
  - `POST` returns 404 "Client not found" for a client of another firm.
  - `PATCH` ignores a `clientId` in the body, so the client cannot change.
- **Roles:** member can create and update, only admin can delete, and viewer can only read.
- **Single-invoice read:** the generator also made a `GET /api/invoices/:id` route, which isn't in your spec, so I removed it.
- **Web:** the `Invoices` page and nav entry follow your layout, with the amount converted from dollars to cents. The `Client` select loads up to 100 clients, which is the API's page-size maximum, so a firm with more than 100 clients won't see the rest.
- **Tests:** I rewrote the generated repository, service, route and page tests. They cover ordering by `issuedOn` then newest first, validation, roles, firm isolation and the `Could not load invoices.` error.
