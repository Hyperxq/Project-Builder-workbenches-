Invoices now have `paidOn`, `POST /api/invoices/:id/pay` works as specified, and the web app has a `Mark paid` button. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Pay endpoint:** it needs `invoices:update`, so viewers get 403. It returns 200 with the updated invoice, or 400 for an invalid `paidOn` such as `2026-02-30`. It returns 404 for an unknown invoice. If the invoice is already paid it returns the 409 `conflict` error and changes nothing. Paying also writes an audit row, like the other invoice changes.
- **Storage:** a new migration, `20261204100000_add_invoices_paid_on.ts`, adds a nullable `paid_on` date column. Existing invoices come back with `paidOn: null`, including any that were already `paid`.
- **Web:** a `Mark paid` button shows after the text of each unpaid invoice. After clicking, the line reads like `$10.00 - paid - issued 2026-03-07 - paid on 2026-03-09`, with no button. The MSW pay handler always returns `2026-03-09`.
- **Tests:** I added tests for the repository, service, routes and the page.

**Beyond the spec:** `PATCH /api/invoices/:id` is otherwise unchanged. The one addition is that changing the status away from `paid` now clears `paidOn`, so it stays `null` for unpaid invoices. A `PATCH` to `paid` leaves `paidOn` as it was, which means `null` unless the invoice was paid through the new endpoint. Say so if you want `PATCH` to set the date too.
