Invoices are added to the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the `resource-slice` schematic with `client` as the parent. It couldn't express the enum status, the amount limits, the required `clientId` or the new ordering, so I rewrote those parts by hand.

- **API:**
  - `GET`, `POST`, `PATCH` and `DELETE` under `/api/invoices` follow your spec.
  - The migration `20261204110003_create_invoices.ts` adds a foreign key to clients.
  - I added a `createClient` test helper.
- **Web:** the page matches your description. The `Client` select loads up to 100 clients, which is the API's maximum page size.
- **Tests:** repository, service, route and page tests cover roles, validation, ordering, pagination, tenant isolation, the `Client not found` case and the load-failure message.

One addition you didn't ask for: `GET /api/invoices/:id` also exists, because the generated slice includes it. Invoices are soft-deleted, like the other resources.
