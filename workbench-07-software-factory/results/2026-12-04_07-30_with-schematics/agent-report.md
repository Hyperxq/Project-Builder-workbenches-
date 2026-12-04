Invoices now carry `paidOn`, `POST /api/invoices/:id/pay` is in place, and the web app has a `Mark paid` button. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Data:** a new migration adds a nullable `paid_on` date column to `invoices`. Every invoice the API returns has `paidOn` as `YYYY-MM-DD` or `null`. Creating or patching an invoice with status `paid` leaves `paidOn` as `null`, since that behaviour wasn't to change.
- **API:** `POST /api/invoices/:id/pay` returns 200 with the updated invoice, using the body's `paidOn` or today's UTC date. Beyond what you specified:
  - A bad `paidOn` answers 400 and an unknown invoice answers 404.
  - An already-paid invoice answers 409 with the error body you specified.
  - Viewers get 403, because the route uses the same `invoices:update` permission as editing.
  - Paying writes an audit row, like other updates.
  - Two simultaneous pay requests can't both succeed, because the update only matches invoices that aren't already paid.
- **Web:** each unpaid invoice shows a `Mark paid` button after its text. After clicking, the line reads e.g. `$1250.50 - paid - issued 2026-04-15 - paid on 2026-03-09` with no button. Dates use the existing `formatDate`.
- **Tests:** I added repository, service and route tests for the pay behaviour. A page test for the button runs against a new MSW handler. The mock handler always pays with `2026-03-09` unless the request sends a date.

I didn't use the pbuilder generators, since this extends an existing resource rather than adding one. I didn't run `builder validate`.
