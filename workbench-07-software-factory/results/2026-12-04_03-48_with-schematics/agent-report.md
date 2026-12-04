Contacts are added to the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, and `builder validate` reports no findings.

I started from the `resource-slice` schematic with `client` as parent, then fixed what it got wrong for this spec. It had left `email` as a plain string and set the role limit at 200. It had also made `clientId` optional in the list, allowed `clientId` in PATCH, and skipped the client check on create. The generated tests and page didn't match the spec either, so I rewrote them.

- **Contract:** `name` is trimmed and 1–200 characters, `role` is trimmed and 1–100, and `email` is a valid address of at most 200 characters. `clientId` is required and must be a UUID on the list. PATCH accepts only `name`, `role` and `email`, with at least one.
- **API:**
  - Create answers 404 `Client not found` when the client isn't in the same firm.
  - Delete is a soft delete, and a second delete answers 404 `Contact not found`.
  - The list is newest first.
  - Roles follow matters: viewers read, members create and update, admins delete.
  - It also has a `GET /api/contacts/:id` route that the spec didn't ask for. I left it in.
- **Web:** There is a `Contacts` nav entry and page with the `Client` select, the `Name`, `Role` and `Email` form with an `Add contact` button, and the list shown as `<name> (<role>) - <email>`. Pagination is 10 per page, and the failure text is `Could not load contacts.`
- **Tests:** The tests cover the repository, service, routes and page. They cover a missing or non-UUID `clientId`, bad email, blank name, over-long role, an unknown client, cross-firm isolation and the role limits. The page tests cover pagination, switching client, adding a contact and the load error.

A new migration, `20261204090001_create_contacts.ts`, creates the `contacts` table. I didn't run it against a database, but the API tests migrate their own test database and pass.
