Add **Invoices** to clients, so we can see what each client was billed.

An invoice has an `amountCents` (a whole number from 1 to 1000000000), an `issuedOn` date (written `YYYY-MM-DD`) and a `status` that is `draft`, `sent` or `paid` (`draft` when not given). It belongs to one client.

API under `/api/invoices`:

- `GET /api/invoices?clientId=<id>` lists the invoices of a client, latest `issuedOn` first (when two share a date, the one created last comes first), as `{ "items": [...], "page", "pageSize", "total" }` with the usual `page` and `pageSize` parameters. `clientId` is required: without it, or if it is not a UUID, the answer is 400.
- `POST /api/invoices` creates an invoice from `{ clientId, amountCents, issuedOn, status? }` and answers 201. A `clientId` that is not a client of the same firm answers 404 with message `Client not found`. `amountCents` must be an integer (`0` and `12.5` are invalid) and an unknown `status` such as `void` is invalid.
- `PATCH /api/invoices/:id` changes any of `amountCents`, `issuedOn` and `status` (at least one). The client cannot change.
- `DELETE /api/invoices/:id` answers 204. The invoice is no longer listed afterwards, and a second delete answers 404.

An invoice is `{ id, clientId, amountCents, issuedOn, status, createdAt, updatedAt }`, with `issuedOn` returned as `YYYY-MM-DD`. Invalid input answers 400 and an unknown invoice 404 with message `Invoice not found`, in the usual error format. Roles work as for matters: viewers can only read, members can also create and update, only admins can delete. Each firm only sees its own invoices.

In the web app, add an `Invoices` entry to the navigation. The page has the heading `Invoices`, a `Client` select listing the clients by name (the first one selected by default), a form with an `Amount` field (a number in dollars with cents, for example `1250.50`, sent as 125050 cents), an `Issued on` date field, a `Status` select with `draft`, `sent` and `paid` (default `draft`) and an `Add invoice` button, and the list of invoices of the selected client, each shown as `$<amount with two decimals> - <status> - issued <date>` with the date as month/day/year, for example `$1250.50 - sent - issued 4/15/2026`. The list is paginated 10 per page with `Previous` and `Next` buttons and the text `Page <n> of <total pages>`. It shows `Could not load invoices.` on failure.

Add tests. When you are done, `pnpm typecheck`, `pnpm lint` and `pnpm test` pass.
