Invoices now record when they were paid, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't use the pbuilder schematics, and I didn't run `builder validate`.

**API**
- A new migration adds a nullable `paid_on` date column to invoices.
- Every invoice returned by the API now has `paidOn` as `YYYY-MM-DD`, or `null` while unpaid.
- `POST /api/invoices/:id/pay` follows your spec: 200 with the updated invoice, 400 for an invalid date, 409 with the `conflict` envelope if already paid, 404 for an unknown invoice, 403 for viewers.
- A `paidOn: null` in the body also answers 400, since I treat anything but a valid date string as invalid.
- Paying writes an `update` audit row, as PATCH does.
- The 409 check is atomic: the update only matches rows that aren't already paid, so a double click can't pay twice.
- `PATCH /api/invoices/:id` is unchanged. Setting `status: 'paid'` through PATCH therefore does not set `paidOn`, so that invoice shows `paidOn: null`.

**Web**
- Each unpaid invoice has a `Mark paid` button after its text. After clicking, the line reads like `$10.00 - paid - issued 2026-03-07 - paid on 2026-03-09`, with no button.
- A failed pay shows an alert, "Could not mark invoice paid."

**Tests**
- I added repository, service and route tests for paying, and a page test for the button.
- I changed one existing page test, because the mock's already-paid invoice now carries a `paidOn`, so its line gained `- paid on 2026-12-26`.
