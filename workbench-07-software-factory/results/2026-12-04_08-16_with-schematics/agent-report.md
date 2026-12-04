Invoices are added to the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the `resource-slice` schematic and then reworked what it generated to match your spec. I changed these things:
- **Contracts and API:** the contract schemas, the migration, the repository, the service and the routes. They now cover amount and status validation, the `draft` default, the required `clientId` on the list, and the `Client not found` check against the same firm. They also cover ordering by `issuedOn` then newest created first, and removing the client from the update input.
- **Web:** the page, the API function, the query hooks and the MSW handlers. The page has the client select, the amount-in-dollars form and the paginated list, formatted as you described.
- **Tests:** I rewrote the generated repository, service and route tests and the page test around the actual behaviour.

I made two choices beyond the spec:
- **Client foreign key:** the migration puts a foreign key on `client_id` referencing `clients.id`.
- **Client select size:** the select loads the first 100 clients, which is the API's maximum page size. A firm with more clients than that would not see the rest.

I also left in `GET /api/invoices/:id` from the generated code. You didn't ask for it.
