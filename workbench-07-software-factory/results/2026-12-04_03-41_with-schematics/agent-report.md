Invoices now work end to end, in the API and in the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **Generator not used:** the project's `resource-slice` generator needs a required string field, and an invoice has none. I wrote the slice by hand, copying the Deadlines module, which has the same shape (a parent plus a date).
- **API:** `/api/invoices` has list, create, update and delete as you described them. The code follows the Deadlines layout:
  - a new contract
  - a migration for an `invoices` table
  - a repository, service and routes, mounted in `app.ts`
  - an audit row on every create, update and delete
- **Web:** there is an `Invoices` entry in the navigation and a page with the `Client` select, the form and the paginated list. The amount is typed in dollars and sent as cents, for example `1250.50` becomes 125050. The list shows lines like `$1250.50 - sent - issued 4/15/2026`.
- **Client select limit:** the select loads the first 100 clients, the same way the Deadlines page loads matters. A firm with more than 100 clients won't see the rest.
- **Tests:** repository, service and route tests for the API, and a page test for the web app that uses new MSW handlers.

I did not add a test for the `Invoices` navigation entry itself.
