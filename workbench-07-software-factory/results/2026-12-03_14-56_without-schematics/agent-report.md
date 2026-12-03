Invoices now carry `paidOn`, and `POST /api/invoices/:id/pay` and the `Mark paid` button are both in. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **API:** the pay endpoint behaves as you specified. The 400, 409, 404 and 403 cases are all covered. It needs `invoices:update`, so viewers get 403. A new migration adds the `paid_on` column.
- **Web:** unpaid invoices show a `Mark paid` button after their text. Clicking it gives a line like `$10.00 - paid - issued 2026-03-07 - paid on 2026-03-09` with no button. The MSW handlers have a matching pay endpoint.
- **Tests:** I added tests to the existing invoices repository, service, routes and page test files.

I made three decisions you didn't specify:
- **Backfill:** invoices that were already `paid` get `paidOn` set to the date they were last updated.
- **PATCH and create:** I kept `paidOn` consistent with `status` on those paths too. Setting `status: paid` through `PATCH` or on create sets `paidOn` to today (UTC), keeping any date already there. Moving an invoice away from `paid` clears it. Without this, a paid invoice could show `paidOn: null`. The `PATCH` status change otherwise works as before. If you'd rather `PATCH` and create leave `paidOn` alone, it's a small change in the repository.
- **No-body pay requests:** a `POST` with no body at all is treated as `{}`, so it pays with today's date.
