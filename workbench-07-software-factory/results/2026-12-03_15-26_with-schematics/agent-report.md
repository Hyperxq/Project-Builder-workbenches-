Invoices now carry `paidOn`, and `POST /api/invoices/:id/pay` and the `Mark paid` button are in place. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **Database:** a new migration adds a nullable `paid_on` date column. Existing invoices read as `paidOn: null`.
- **Pay endpoint:** it uses the `invoices:update` permission, so viewers get 403. It takes the optional `{ "paidOn": "YYYY-MM-DD" }` body and defaults to today's date in UTC. An invalid date gets 400, an unknown invoice 404, and an already-paid invoice 409 with the error body you specified.
- **Race protection:** the update only matches invoices that aren't already paid, so two simultaneous pay requests can't both succeed. The update is also recorded in the audit log.
- **Web:** each unpaid invoice shows `Mark paid` after its text. After clicking, the line reads like `$10.00 - paid - issued 2026-03-07 - paid on 2026-03-09`, with no button. Dates use the app's existing `formatDate`.
- **Tests:** I added repository, service and route tests for the pay flow, plus a page test with a mock handler for the new endpoint. The existing page tests now match the invoice text with a regex, because the button sits inside the same list item.

`PATCH /api/invoices/:id` with `status: "paid"`, and creating an invoice with status `paid`, do not set `paidOn`; it stays `null`. You asked for PATCH to keep working as it does today, so I left it alone. The catch is that such an invoice can't be paid again through the pay endpoint, because it already counts as paid.
