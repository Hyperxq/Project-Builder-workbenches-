Invoices are in, on the API and in the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

**API:**
- `/api/invoices` has `GET`, `POST`, `PATCH /:id` and `DELETE /:id`, with the roles, validation and error messages you described.
- The `GET` list is ordered latest `issuedOn` first, then latest created.
- A new migration, `20260901000001_create_invoices.ts`, adds the `invoices` table.
- The module follows the same repository, service and routes split as time entries, with a test file for each.
- I also added `invoices` to the tables that `resetDb` truncates.

**Web:**
- There is an `Invoices` entry in the navigation and a new `InvoicesPage` with the `Client` select, the add form, the list lines like `$1250.50 - sent - issued 4/15/2026` and the paginated list.
- The `Amount` field is converted to whole cents before it is sent (`1250.50` becomes 125050).
- I added MSW handlers for the page and a page test.
- Beyond what you specified, the form shows `Could not add invoice.` if creating fails.

The request and response shapes are in `packages/contracts/src/invoices.ts`.

I did not run the migration against a dev database. The API tests do create and migrate their own test database, and they pass.
