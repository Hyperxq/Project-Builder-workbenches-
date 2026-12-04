Invoices are added to the API and the web app. `pnpm typecheck`, `pnpm lint`, `pnpm test` and `builder validate` all pass.

I generated the base with the `resource-slice` schematic (parent `client`), then rewrote what it got wrong for this spec:

- **Fields:** the schematic requires a string field, so it made `status` a free string. I changed `status` to the `draft`/`sent`/`paid` enum, defaulting to `draft`, and `amountCents` to an integer from 1 to 1,000,000,000.
- **List:** `clientId` is now required and must be a UUID. Invoices are ordered by `issuedOn` descending, then newest created first.
- **Create and update:** creating checks that the client belongs to the same firm, and answers 404 `Client not found` otherwise. `PATCH` can no longer change the client.
- **Web page:** I replaced the generated page. It has the `Client` select (first client by default), the `Amount` field converted to cents, `Issued on`, `Status`, `Add invoice`, the list text format, pagination and the error message. The Invoices entry is in the navigation.
- **Tests:** I rewrote the generated repository, service, route and page tests to match this spec, covering roles, tenant isolation and validation.

The client select loads at most 100 clients, which is the API's page-size limit. A firm with more than 100 clients would not see the rest in it.

The migration is `20261204050003_create_invoices.ts`.
