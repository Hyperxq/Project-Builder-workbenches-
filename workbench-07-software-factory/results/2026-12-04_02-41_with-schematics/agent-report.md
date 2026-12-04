Contacts is in: the `/api/contacts` endpoints and the `Contacts` page in the web app, with API and web tests. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the `resource-slice` schematic with `--parent client`, then adapted its output to your spec. The generated code was missing several things:
- **Validation:** the email check, a 100-character limit on `role`, and a 400 when `clientId` is missing from the list query.
- **Client lookup:** creating a contact now answers 404 `Client not found` for a client outside the firm.
- **Immutable client:** `PATCH` rejects `clientId`, so the client can't change.
- **Page:** the `Client` select, the `Add contact` button, and the `<name> (<role>) - <email>` format.

The schematic also generated a `GET /api/contacts/:id` route and a matching fetch in the web app. You didn't ask for them, and I left them in.

The new migration is `20261204080001_create_contacts.ts`, and `contacts` is now truncated by `resetDb`.
