Invoices are in, for both the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I generated the base with the `resource-slice` schematic (child of `client`), then changed it to fit your spec.

**API**
- **Endpoints:** `/api/invoices` has list, create, update and delete. I also kept a `GET /api/invoices/:id`, which you didn't ask for.
- **Contracts:** amount is an integer from 1 to 1000000000, status is `draft`/`sent`/`paid` (default `draft`), and `issuedOn` is `YYYY-MM-DD`.
- **List:** `clientId` is required and must be a UUID, otherwise 400. Results sort by `issuedOn` descending, then by creation time descending.
- **Create:** a `clientId` that isn't a client of the same firm answers 404 `Client not found`.
- **Update:** the client cannot be changed.
- **Delete:** it is a soft delete, so a second delete answers 404.
- **Database:** a new migration, `20261204080003_create_invoices.ts`, adds the table with a foreign key to `clients`.
- **Roles and firms:** access follows the existing role rules (viewers read, members also create and update, admins also delete). Each firm only sees its own invoices.

**Web**
- **Page:** an `Invoices` nav entry opens the page. It has a `Client` select (first client by default), the add form, and the list. The form takes the amount in dollars (`1250.50` is sent as 125050) and the `Status` select defaults to `draft`.
- **List:** rows read like `$1250.50 - sent - issued 4/15/2026`, 10 per page, with `Previous`, `Next` and `Page n of m`. A failed load shows `Could not load invoices.`

**Tests:** I added repository, service and route tests for the API, plus a page test with MSW handlers for the web app.
