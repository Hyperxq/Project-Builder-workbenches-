Contacts are in, on the API and in the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

**API**
- The new module is `apps/api/src/modules/contacts/`, with the repository, service and routes. It is mounted at `/api/contacts` and follows the Invoices module, since invoices also hang off a client.
- The migration is `20261205000001_create_contacts.ts`. I added `contacts` to the `TRUNCATE` list in `test/helpers.ts`, as AGENTS.md asks.
- The validation schemas are in `packages/contracts/src/contacts.ts`. `clientId` is required and must be a UUID on the list. `PATCH` rejects a body with no fields, and it also rejects a `clientId`.
- Deletes are soft deletes. Creating, updating and deleting a contact each write an audit-log entry.
- Create, update and delete record an audit entry for the contact.

**Web**
- I added `features/contacts/` with the `Contacts` page and an entry in the navigation. The page follows your spec for the heading, the `Client` select, the form and the paginated list. It also shows `Could not load contacts.` on failure.
- I added MSW handlers for contacts in `mocks/handlers.ts`.

I wrote repository, service and route tests for the module, plus a `ContactsPage` test.

The API's default page size is 25 when no `pageSize` is sent. The web page asks for 10 per page.
