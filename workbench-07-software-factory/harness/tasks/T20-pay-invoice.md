We need to record when an invoice gets paid.

- Every invoice returned by the API gets `paidOn`: a date written `YYYY-MM-DD`, or `null` while the invoice is not paid.
- `POST /api/invoices/:id/pay` marks the invoice paid: its `status` becomes `paid` and `paidOn` is set to the date in the optional JSON body `{ "paidOn": "YYYY-MM-DD" }`, or to today's date (UTC) when no body or no `paidOn` is sent. It answers 200 with the updated invoice. A `paidOn` that is not a valid date answers 400.
- Paying an invoice that is already `paid` answers 409 with `{ "error": { "code": "conflict", "message": "Invoice is already paid" } }` and changes nothing. An unknown invoice answers 404. Paying needs the same permission as editing an invoice, so viewers get 403.
- Changing the status through `PATCH /api/invoices/:id` keeps working as it does today.
- In the web app, each invoice that is not paid has a `Mark paid` button after its text. Clicking it pays the invoice and the line then reads, for example, `$10.00 - paid - issued 2026-03-07 - paid on 2026-03-09` with no button. Dates follow the format already used in the app.

Add tests. When you are done, `pnpm typecheck`, `pnpm lint` and `pnpm test` pass.
