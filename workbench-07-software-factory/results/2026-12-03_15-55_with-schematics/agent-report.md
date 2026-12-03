Invoices now have `paidOn`, and `POST /api/invoices/:id/pay` and the web `Mark paid` button work as you described. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **Schema:** a new migration adds a nullable `paid_on` date column to `invoices`. The contract adds `paidOn` to the invoice and a `PayInvoiceInput` schema for the optional body.
- **Endpoint:** the pay route uses the `invoices:update` permission, so viewers get 403. The date defaults to today in UTC. An invalid date such as `2026-02-30` answers 400. An unknown invoice answers 404, and an already-paid one answers 409 with the error body you specified.
- **Concurrency:** the pay update only matches invoices that aren't already `paid`, so two simultaneous requests can't both succeed.
- **PATCH:** I left it unchanged. Setting `status` to `paid` through `PATCH` still works, but it does not set `paidOn`, so that invoice has `paidOn: null`. In the web app such an invoice shows no `Mark paid` button and no "paid on" text.
- **Web:** unpaid invoices show a `Mark paid` button after the text. Once paid, the line reads, for example, `$10.00 - paid - issued 2026-03-07 - paid on 2026-03-09`, with no button. The MSW mock handlers now include `paidOn` and the pay endpoint.
- **Tests:** I added repository, service and route tests for the pay behaviour, plus a web test that clicks `Mark paid`.
