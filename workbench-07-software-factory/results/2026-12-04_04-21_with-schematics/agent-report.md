Contacts are added end to end: the API under `/api/contacts` and the `Contacts` page in the web app, with a nav entry. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the `resource-slice` schematic, which generated the migration, repository, service, routes, contracts, web feature, MSW handlers and tests. I then changed the generated code to match your spec:

- **Validation:**
  - `email` must be a valid address of at most 200 characters, and `role` is limited to 100 characters.
  - `clientId` is required on the list query, so a missing or non-UUID value answers 400.
  - Update accepts only `name`, `role` and `email`, so the client cannot change.
- **Client check:** creating a contact whose `clientId` is not a client of the same firm answers 404 with `Client not found`.
- **Web page:** it has a `Client` select (first client selected by default), `Name`, `Role` and `Email` fields, and an `Add contact` button. Contacts show as `<name> (<role>) - <email>`, 10 per page, with `Previous`, `Next` and `Page <n> of <total>`.
- **Tests:** I rewrote the generated repository, service, route and page tests, and the MSW handlers, to cover these rules and the three roles.

There is also a `GET /api/contacts/:id` route, which the generator added and your spec doesn't mention. I left it in because it mirrors the other resources.

The `contacts.client_id` column has no foreign key to `clients`. This matches how `notes.matter_id` is done, and the service does the client check instead.
