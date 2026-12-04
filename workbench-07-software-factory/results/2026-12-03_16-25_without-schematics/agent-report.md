Invoices now record when they were paid. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, including the new tests.

**API**
- There is a new migration, `20261203000001_add_invoice_paid_on.ts`, that adds a nullable `paid_on` date column. Every invoice the API returns now has `paidOn` as `YYYY-MM-DD`, or `null` while unpaid.
- `POST /api/invoices/:id/pay` checks the optional `paidOn` against the contract and defaults to today (UTC). It requires `invoices:update`, so viewers get 403.
- Paying an unknown invoice answers 404. Paying an already-paid invoice answers 409 with the error body you specified and changes nothing.
- The status change is a single conditional update, so two simultaneous pay requests can't both succeed. Each successful payment writes an `update` audit entry.
- `PATCH /api/invoices/:id` is untouched. This means patching `status` to `paid` leaves `paidOn` as `null`, and a later `/pay` on that invoice answers 409. Say if you want PATCH to set the date too.
- Invoices that were already `paid` before this change also have `paidOn: null`.

**Web**
- Each unpaid invoice has a `Mark paid` button after its text. After clicking, the line reads like `$10.00 - paid - issued 2026-03-07 - paid on 2026-03-09` with no button, using the app's existing `formatDate`.
- The mock server's pay handler in `mocks/handlers.ts` always returns `2026-03-09` as the paid date.

**Tests**
I added repository, service and route tests (viewer 403, invalid date 400, 409 body, 404, and the default date). I also added a web test for clicking `Mark paid`.
