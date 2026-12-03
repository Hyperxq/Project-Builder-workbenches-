Contacts are in, for both the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, including the new tests.

- **API:** `GET`, `POST`, `PATCH` and `DELETE` under `/api/contacts` follow the Invoices module. Roles, 400/404 errors and firm isolation work as for matters. Deletes are soft deletes, so a deleted contact drops out of the list and a second delete answers 404.
- **Database:** a new migration creates the `contacts` table. I also added `contacts` to the `resetDb` truncate list in the test helpers.
- **Web:** a `Contacts` entry in the navigation opens the page you described. It has the `Client` select, the `Name`, `Role` and `Email` form with `Add contact`, and the 10-per-page list with `Previous`, `Next` and `Page <n> of <total pages>`. The error text is `Could not load contacts.`
- **Tests:** repository, service and route tests for the API, plus `ContactsPage.test.tsx` with MSW handlers for the web page.

`PATCH` ignores a `clientId` in the body rather than rejecting it, so the client cannot change but the request still succeeds. That is how Invoices behaves too.
