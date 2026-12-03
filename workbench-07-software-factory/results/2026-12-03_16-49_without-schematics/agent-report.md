Contacts are added to the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

I followed the Invoices module (the resource that also belongs to a client) for the API and the web feature.

- **Contract:** `packages/contracts/src/contacts.ts`, exported from the index. Name, role and email are trimmed, with the length limits and the email check from your spec.
- **Migration:** `20260101000018_create_contacts.ts` adds the `contacts` table. I also added `contacts` to the table list that `resetDb` truncates.
- **API:** `GET`, `POST`, `PATCH` and `DELETE` under `/api/contacts`, mounted in `app.ts`. The `contacts:<verb>` access checks give the viewer, member and admin roles you described. Delete is a soft delete, and the list is ordered newest first.
- **Web:** a `Contacts` entry in the navigation and a `ContactsPage` with the `Client` select, the `Name`, `Role` and `Email` form, the paginated list and the failure message. I added the mock handlers in `mocks/handlers.ts`.
- **Tests:** repository, service and route tests for the API, plus `ContactsPage.test.tsx`.

The web page only lists and adds contacts. Editing and deleting are available through the API only.
