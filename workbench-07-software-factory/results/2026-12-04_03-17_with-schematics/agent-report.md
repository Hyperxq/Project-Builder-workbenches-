Contacts are in, for both the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I generated the base with the `default:resource-slice` schematic, using client as the parent, then changed it to match your spec:

- **Validation:**
  - `name` is 1–200 characters after trimming.
  - `role` is 1–100 characters after trimming.
  - `email` is a valid address of at most 200 characters.
  - `clientId` is required and must be a UUID on the list endpoint.
- **Create:** a `clientId` that isn't a client of the same firm answers 404 `Client not found`.
- **Update:** a `PATCH` can't change the client.
- **Web page:** the `Contacts` page has the `Client` select (first client selected by default), the `Name`, `Role` and `Email` form with an `Add contact` button, and the paginated list. Items are shown as `<name> (<role>) - <email>`, with `Previous`/`Next`, `Page <n> of <total pages>`, and the `Could not load contacts.` error.
- **Tests:** I rewrote the generated repository, service and route tests and the page test. They cover roles, the 400 and 404 cases, tenant isolation, pagination and audit rows.

The generated code also gave contacts a `GET /api/contacts/:id` endpoint. You didn't ask for it, and I left it in because the matters and invoices modules have one too.
