Invoices now have `paidOn` and a pay endpoint, and the web app has a `Mark paid` button. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings. I did this by hand rather than with the `resource-slice` schematic, because that one adds new resources and this changes an existing one.

- **Data and API shape:**
  - A new migration, `20261204130000_add_invoices_paid_on.ts`, adds a nullable `paid_on` date column.
  - Every invoice the API returns now has `paidOn`, which is a `YYYY-MM-DD` string or `null`.
  - The request body for paying is a new `PayInvoiceInput` in `packages/contracts/src/invoices.ts`.
- **Pay endpoint:** `POST /api/invoices/:id/pay` uses the `invoices:update` permission, so viewers get 403. A missing invoice gets 404. An invalid `paidOn` gets 400. An invoice that is already paid gets the 409 `conflict` envelope you specified. Paying also writes an audit row, like the other invoice updates.
- **No double-pay:** The service pays with one conditional update (only if the status isn't already `paid`). Two simultaneous pay requests therefore can't both succeed.
- **PATCH is unchanged:** Setting `status` to `paid` through `PATCH /api/invoices/:id` works as before, but it doesn't touch `paidOn`. An invoice paid that way keeps `paidOn: null`. Say so if you'd rather PATCH set it too.
- **Web:** Each unpaid invoice shows a `Mark paid` button after its text. Once paid, the line reads `... - paid on 2026-03-09` and the button is gone. Dates go through the existing `formatDate`.

I added repository, service and route tests, and a page test for the button. The mock pay handler in `mocks/handlers.ts` always returns `2026-03-09` so the page test is deterministic.
