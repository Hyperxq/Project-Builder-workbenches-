Clients now work end to end: API, web page, navigation entry and tests. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

I followed the Matters layout from AGENTS.md. The new code includes:
- the shared contract in `packages/contracts/src/clients.ts`
- a migration `20260201000001_create_clients.ts`
- the repository, service and routes in `apps/api/src/modules/clients/`, mounted at `/api/clients`
- the web feature in `apps/web/src/features/clients/`, with MSW handlers and a `Clients` entry in `App.tsx`

Choices I made where the spec was silent:
- **Email:** it is trimmed before it is validated and stored.
- **Audit log:** create, update and delete are written to the audit log, the same as for matters.
- **Phone on create:** the API accepts a missing `phone` but rejects `phone: null`. It only accepts `null` on update, where it clears the phone.
- **Phone on the form:** an empty field is left out of the request, so the client is stored with `phone: null`.
- **Test cleanup:** I added `clients` to the tables that `resetDb` truncates.

The tests cover the repository, service and routes, including roles, tenant isolation, validation and pagination. The web tests cover the list, pagination, create, the loading text and the error text.

I haven't run the app in a browser.
