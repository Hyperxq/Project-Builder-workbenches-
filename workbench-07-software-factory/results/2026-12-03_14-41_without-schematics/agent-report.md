Invoices are added to the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, with 115 API tests and 20 web tests.

- **API:** `GET`, `POST`, `PATCH` and `DELETE` on `/api/invoices` are in place, built on the same pattern as time entries. The contract is in `packages/contracts/src/invoices.ts`, and a new migration creates the `invoices` table. Dates come back as `YYYY-MM-DD`. Deleting is a soft delete, and creating, updating and deleting are written to the audit log.
- **Web:** there is an `Invoices` entry in the navigation. The page has the `Client` select, the `Amount`, `Issued on` and `Status` fields and the `Add invoice` button. The list is paginated 10 per page and shows each invoice in the `$1250.50 - sent - issued 4/15/2026` format. `Amount` is converted to cents before sending.
- **Tests:** I added repository, service and route tests for the API, plus a page test and MSW handlers for the web.

I also added `invoices` to the table list that `resetDb` truncates in `test/helpers.ts`.

The `Amount` field accepts 0.01 up to 10,000,000 dollars, which matches the 1 to 1,000,000,000 cent limit.
