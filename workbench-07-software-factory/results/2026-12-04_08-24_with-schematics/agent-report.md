Contacts are in place across the API, the web app and the tests. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I generated the skeleton with the `resource-slice` schematic (`--parent=client`) and then corrected it by hand. The generated code didn't match your spec in several ways:
- **Validation:** `email` is now a real email address (max 200 characters, trimmed) and `role` is capped at 100 characters. `clientId` is required on the list and can't be changed by PATCH.
- **Client check:** creating a contact with a `clientId` that isn't a client of the same firm answers 404 `Client not found`.
- **Web page:**
  - The page has a `Client` select listing clients by name, with the first one selected by default.
  - The form has Name, Role and Email fields and an `Add contact` button.
  - Each contact is shown as `<name> (<role>) - <email>`.
- **Generated defaults replaced:** the generated page had a free-text client id field and a `Create contact` button, which I removed.
- **Tests:** I rewrote the generated API and web tests to cover the above.

I didn't add a foreign key from `contacts.client_id` to clients. The service checks the client instead, the same way invoices do.

Contacts appears in the navigation and the router is mounted at `/api/contacts`. A new migration, `20261204130001_create_contacts.ts`, creates the table, and `resetDb` now truncates it.
