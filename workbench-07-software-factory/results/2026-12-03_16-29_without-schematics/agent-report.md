Clients are now in the app, covering both the `/api/clients` API and the web page. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I haven't run it by hand against a real database or browser.

- **Layout:** it follows the Matters shape. That means a contract in `packages/contracts/src/clients.ts`, a new migration `20260101000007_create_clients.ts`, and a repository, service and routes under `modules/clients`. On the web side there is a `features/clients` folder with MSW handlers and a `Clients` navigation entry.
- **Validation:** `name` is trimmed to 1–200 characters. `email` is trimmed, at most 200 characters, and must be a valid address. `phone` is trimmed to 1–50 characters.
- **Create vs. update:** `phone` can be left out on create, and it is stored as `null`. On `PATCH`, `phone: null` clears it. I did not make create accept an explicit `phone: null`, so that request returns 400.
- **Roles and tenants:** clients use the same role checks as matters. Viewers can read, members can also create and update, and only admins can delete. Each firm only sees its own clients. Deletes are soft deletes with an audit entry, like matters.
- **Web form:** the page form leaves `phone` out of the request when the field is empty.
- **Tests:** I added repository, service and route tests, plus a `ClientsPage` test. The page test covers the list, pagination, creating a client and the load-failure message. `resetDb` now also truncates the `clients` table.
