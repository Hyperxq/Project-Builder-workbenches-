Invoices are now on clients, through the API under `/api/invoices` and in the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **API:** list, create, update and delete behave as you specified. They sit in a new `invoices` module that follows the time-entries module, and the table comes from a new migration, `20260101000014_create_invoices.ts`. `resetDb` in the test helpers now also truncates `invoices`.
- **Web:** there is an `Invoices` entry in the navigation and a new page with the client select, the form, the paginated list and the load-error message. It has MSW handlers in `mocks/handlers.ts`. The amount is converted to cents by rounding `Number(amount) * 100`.
- **Tests:** repository, service and routes tests for the API, plus a page test for the web.

I added one thing you didn't ask for: if adding an invoice fails, the page shows `Could not add invoice.`, the same way the time entries page does.

The web page only lists the first 100 clients in the select.
