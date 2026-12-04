Invoices now record when they're paid. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **API:** every invoice returns `paidOn` (`YYYY-MM-DD` or `null`). `POST /api/invoices/:id/pay` works as you specified, including `paidOn` defaulting to today (UTC) and the 400, 404, 409 and viewer-403 cases. It uses the `invoices:update` permission.
- **Database:** a new migration adds a nullable `paid_on` column to `invoices`. For invoices already marked `paid`, it fills `paid_on` with the date of their last update. Without that backfill they would show `paidOn: null` even though they're paid. That date is only an approximation of the real payment date.
- **Web:** unpaid invoices show a `Mark paid` button after the text. After clicking, the line reads like `$10.00 - paid - issued 2026-03-07 - paid on 2026-03-09`, with no button.
- **Tests:** I added tests at the repository, service and route level, plus a web page test and an MSW handler for the pay endpoint.

`PATCH /api/invoices/:id` is unchanged. If it sets `status` to `paid`, `paidOn` stays `null`. The same happens when an invoice is created with `status: paid`. In the web app, a paid invoice with no date shows no "paid on" text. I left this alone because you asked for PATCH to keep working as it does today. Setting `paidOn` in those cases would be a small change if you want it.
