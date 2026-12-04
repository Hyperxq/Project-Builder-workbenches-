Invoices now record when they were paid. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

**What changed**
- **Data:** a new migration adds a nullable `paid_on` date column to `invoices`. Every invoice the API returns now has `paidOn`, which is `null` while unpaid.
- **Endpoint:** `POST /api/invoices/:id/pay` is added and uses the same `invoices:update` permission as editing. Behaviour:
  - It sets `status` to `paid` and `paidOn` to the body date, or to today (UTC) if none is sent.
  - It answers 400 for an invalid date, 404 for an unknown invoice and 403 for viewers.
  - It answers 409 with the specified error body when the invoice is already paid.
  - It writes an audit row, like the other invoice updates.
- **Web:** unpaid invoices show a `Mark paid` button after the text. Once paid, the line reads `... - paid - issued 2026-03-07 - paid on 2026-03-09` with no button.
- **Tests:** new repository, service, route and web-page tests cover the above.

**Decisions to confirm**
- **Paid via `PATCH` or create:** an invoice set to `paid` through `PATCH` or at creation keeps `paidOn` as `null`, since you wanted `PATCH` unchanged. Its line shows ` - paid` with no "paid on" part and no button. `POST .../pay` on it answers 409.
- **Concurrency:** the pay update only applies to invoices that are not yet paid. Two simultaneous pay requests can't both succeed; the second one gets the 409.
