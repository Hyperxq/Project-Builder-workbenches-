Invoices are added to the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I didn't use the `resource-slice` generator. It has no enum fields, no custom list ordering and no page behaviour like the dollars-to-cents field, so I wrote the slice by hand. I copied the shape of the time-entries module.

**API**
- `/api/invoices` has list, create, patch and delete, with the roles, 400/404 answers and `Client not found` / `Invoice not found` messages you described.
- Create and update also write audit rows, as the other resources do.
- I added a `GET /api/invoices/:id` route, as time entries have one.
- It needs a new migration, `20261204110000_create_invoices.ts`, so run `pnpm db:migrate` to create the `invoices` table.

**Web**
- The `Invoices` page and nav entry follow your spec.
- The Amount field is turned into cents with `Math.round(Number(amount) * 100)`.

**Tests**
- Repository, service and route tests cover the API, and `InvoicesPage.test.tsx` with MSW handlers covers the page.
- I added `invoices` to the table reset in `test/helpers.ts`.
