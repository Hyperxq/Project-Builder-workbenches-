Invoices now have `paidOn`, and `POST /api/invoices/:id/pay` and the `Mark paid` button work as specified. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **Data and API:**
  - A new migration adds a nullable `paid_on` date column to `invoices`.
  - `paidOn` is part of the invoice contract, so every returned invoice carries it, `null` until paid.
  - The pay endpoint answers 200 with the updated invoice, 400 for a bad `paidOn`, 404 for an unknown invoice and 409 when it is already paid. It needs the same permission as editing, so viewers get 403.
  - The paid check and the update happen in one statement, so two simultaneous pay requests can't both succeed.
  - Paying also writes an audit row.
- **Web:** An invoice that isn't paid shows a `Mark paid` button after its text. After clicking, the line reads like `$10.00 - paid - issued 2026-03-07 - paid on 2026-03-09`, with no button. The MSW handlers got a matching pay endpoint.
- **Tests:** I added repository, service, route and web page tests for paying.

The status paths that don't go through the new endpoint leave `paidOn` as `null`. That covers creating an invoice with status `paid` and `PATCH /api/invoices/:id` with `{ "status": "paid" }`. Such an invoice shows no button and no "paid on" text. `PATCH` is unchanged, as you asked. The catch is that an invoice can be `paid` with a null `paidOn`. If you'd rather those paths also set `paidOn`, say so.
