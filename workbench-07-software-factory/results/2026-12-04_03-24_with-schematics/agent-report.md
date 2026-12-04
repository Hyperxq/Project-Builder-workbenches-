Invoices now carry `paidOn`, `POST /api/invoices/:id/pay` works as specified, and the web app has a `Mark paid` button. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings. I didn't use a schematic, since none fit this change.

- **Data:** a new migration adds a nullable `paid_on` date column. Existing invoices keep `paidOn: null`, including any that were already `paid`, because there's no date to backfill from.
- **API:**
  - `paidOn` is part of the invoice contract, and the pay endpoint's optional body is validated with the same date check.
  - An invalid `paidOn` answers 400, an unknown invoice 404, and an already-paid one 409 with the error body you specified. Viewers get 403.
  - Paying writes an audit row, like other updates.
- **Web:** unpaid invoices show `Mark paid` after their text. Once paid, the line reads `$… - paid - issued … - paid on …` with no button. I added an MSW handler for the pay call.
- **Tests:** I added repository, service and route tests, plus a page test for clicking the button.

One behaviour you didn't specify: `PATCH` with a status other than `paid` now clears `paidOn`, so it stays `null` whenever the invoice isn't paid. Moving an invoice back to `sent`, for example, drops its paid date. `PATCH` to `paid` still doesn't set a date, as before. If you'd rather `PATCH` never touch `paidOn`, the change is one line in the repository's `update`.
