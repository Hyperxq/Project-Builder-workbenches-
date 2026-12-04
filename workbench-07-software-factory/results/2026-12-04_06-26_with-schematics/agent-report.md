Contacts are added to the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I generated the slice with the `resource-slice` schematic (child of client) and then adjusted it to your spec:

- **Validation:** `name` is trimmed, 1–200 characters. `role` is trimmed, 1–100. `email` is a valid address, at most 200. `PATCH` needs at least one of the three fields and cannot change the client.
- **List:** `clientId` is required and must be a UUID, otherwise 400. Results are newest first.
- **Create:** a `clientId` that is not a client of the same firm answers 404 `Client not found`.
- **Web page:** it has the `Client` select, with the first client selected by default. It also has the form with `Name`, `Role` and `Email` and the `Add contact` button, and rows shown as `<name> (<role>) - <email>`. Pagination is 10 per page with `Previous`, `Next` and `Page <n> of <total>`. A load failure shows `Could not load contacts.` The `Contacts` entry is in the navigation.
- **Tests:** the schematic's repository, service, route and page tests are adapted to these rules. They include the new validation limits, the 404 on a foreign client, tenant isolation and the error state.

The generator's first attempt failed on the `--fields` argument. It worked once I wrote the flags as `--name=...` and `--fields=...`.

The schematic also generates `GET /api/contacts/:id` and a `useContact` hook, which you didn't ask for. I left them in, since matters and invoices have the same.

The seed data for the web mocks uses `contactN@example.com` emails, so the page test checks those strings.
