Invoices now record when they were paid. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, including the new tests.

- **API:**
  - Every invoice has `paidOn`, which is `YYYY-MM-DD` or `null`. It comes from a new `paid_on` column added by a new migration, `20261209000000_add_paid_on_to_invoices.ts`.
  - `POST /api/invoices/:id/pay` follows your spec for 200, 400, 409 and 404. It needs the same permission as editing an invoice, so viewers get 403.
  - Paying also writes an audit row, like the other invoice updates.
- **Web:** unpaid invoices show a `Mark paid` button after their text. Once paid, the line reads like `$10.00 - paid - issued 2026-03-07 - paid on 2026-03-09`, with no button. I added a matching mock handler for the pay endpoint.
- **Tests:** I added repository, service and route tests, plus a page test for the button.
- **PATCH:** it works as before. Setting `status: 'paid'` through `PATCH` leaves `paidOn` as `null`, and I added a test for that. Invoices already marked `paid` before this change also have `paidOn: null`. The page shows those as `paid` with no "paid on" text and no button.
