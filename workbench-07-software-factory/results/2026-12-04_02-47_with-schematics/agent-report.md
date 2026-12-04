Invoices now have a `paidOn` field and a `POST /api/invoices/:id/pay` endpoint, and the invoice list has a `Mark paid` button. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **Schema:** a new migration, `20261204090000_add_invoices_paid_on.ts`, adds a nullable `paid_on` date column to `invoices`. The contract schema returns `paidOn` as `YYYY-MM-DD` or `null`.
- **Pay endpoint:**
  - It takes the optional `{ paidOn }` body and uses today's UTC date when none is sent. An invalid date gets a 400.
  - The update only applies to unpaid invoices. Paying one that is already paid returns the 409 body you specified and changes nothing. An unknown invoice gets 404.
  - It uses `invoices:update`, so viewers get 403.
  - Each payment writes one audit row.
- **Web app:** each unpaid invoice shows `Mark paid` after its text. After clicking, the line reads like `$10.00 - paid - issued 2026-03-07 - paid on 2026-03-09`, with no button.
- **Tests:** I added repository, service and route tests, a page test, and a mock handler for the pay endpoint.

An invoice set to `paid` through `PATCH` or at creation keeps `paidOn: null`, since you asked for `PATCH` to behave as before. Such an invoice shows no button and no "paid on" text, and it can't be paid again through the endpoint (it returns 409).
