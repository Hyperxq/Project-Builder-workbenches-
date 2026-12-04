Invoices now carry `paidOn`, and `POST /api/invoices/:id/pay` and the `Mark paid` button are in place. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I did not run `builder validate` or use the pbuilder tools.

- **Storage:** a new migration, `20261204110000_add_invoices_paid_on.ts`, adds a nullable `paid_on` date column.
- **Contract:** `InvoiceSchema` has `paidOn`, either a `YYYY-MM-DD` date or `null`. There is also a `PayInvoiceInput` schema for the optional body.
- **Pay endpoint:** it needs the same permission as editing, so viewers get 403. It answers 404 for an unknown invoice, and 400 when `paidOn` is not a valid date, such as `2026-02-30`. Without a date it uses today's date in UTC.
- **Already paid:** a second pay answers 409 with the `conflict` envelope and changes nothing. The update is a single conditional write that only touches unpaid invoices, so two simultaneous pays cannot both succeed.
- **Audit:** a successful pay writes an `update` audit row, like other edits.
- **PATCH:** unchanged. An invoice set to `paid` through PATCH keeps `paidOn: null`, and a pay on it then answers 409 because its status is already `paid`.
- **Web:** unpaid lines show `Mark paid` after the text. Once paid, the line reads `… - paid on 2026-03-09` with no button. Dates go through the existing `formatDate`.
- **Tests:** I added tests at the repository, service, route and page level, and updated the MSW handlers.

I dropped a "9 buttons left" check from the page test. The mock invoice list is shared between tests, so the count depended on test order.
