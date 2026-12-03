Invoices now have a `paidOn` field, `POST /api/invoices/:id/pay` is in place, and the web app has a `Mark paid` button. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

**API**
- A new migration, `20260101000019_add_invoices_paid_on.ts`, adds a nullable `paid_on` date column. The contract and repository return it as `paidOn`, either `YYYY-MM-DD` or `null`.
- The pay route needs `invoices:update`, so viewers get 403. It follows the status codes you specified (200, 400, 404 and 409). The 409 body is the exact one you gave, and it changes nothing.
- The check for "already paid" is part of the database update, so two simultaneous pay requests can't both succeed.
- Paying writes an audit row, the same as a PATCH does.
- `PATCH /api/invoices/:id` works as before, with one addition. If it sets a status other than `paid`, it clears `paidOn`, so an invoice that is not paid never keeps a paid date.
- `PATCH` to `paid`, or creating an invoice as `paid`, leaves `paidOn` as `null`. Your spec only defines `paidOn` for the pay endpoint, so I didn't make up a date there. Those invoices show as `$10.00 - paid - issued 2026-03-07` with no "paid on" part. Setting today's date in those cases would be a small change if you want it.

**Web**
- Each unpaid invoice shows `Mark paid` after its text. Once paid, the line reads `… - paid - issued 2026-03-07 - paid on 2026-03-09` with no button.
- A failed pay shows "Could not mark invoice paid."

**Tests**
- I added repository, service and route tests for paying, and a web test for clicking `Mark paid`.
- I changed the existing key-list assertion in the routes test to include `paidOn`.
- The mock handlers now include `paidOn` and a pay endpoint.
