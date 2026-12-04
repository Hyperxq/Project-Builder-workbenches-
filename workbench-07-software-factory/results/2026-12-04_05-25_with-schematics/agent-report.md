Contacts are in, with the API, the web page and tests. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass (211 API tests, 26 web tests), and `builder validate` reports no findings.

I generated the slice with the `resource-slice` schematic, using `client` as the parent, and then changed the generated code to match your spec:

- **Validation:**
  - `name` is trimmed, 1 to 200 characters.
  - `role` is trimmed, 1 to 100 characters.
  - `email` must be a valid address of at most 200 characters.
  - `clientId` is a required UUID on the list, so a missing or malformed one answers 400.
  - `PATCH` takes only `name`, `role` and `email` (at least one). A `clientId` sent in a `PATCH` is ignored, so the client cannot change.
- **Create:** a `clientId` that isn't a client of the same firm answers 404 with `Client not found`.
- **API tests:**
  - Repository, service and route tests cover roles, tenant isolation, newest-first pagination, trimming and invalid input.
  - They also cover the unknown-client 404, and delete answering 204 and then 404.
- **Web:**
  - The `Contacts` page has the `Client` select (first client selected by default), the `Name`, `Role` and `Email` form with `Add contact`, and the paginated list.
  - Each contact reads `<name> (<role>) - <email>`.
  - The page tests use MSW handlers filtered by client.

The `Email` input on the page has `type="email"`, so the browser also checks the format before the form is submitted.

The migration is `20261205000001_create_contacts.ts`. The `client_id` column has no foreign key to `clients`. The service checks that the client exists on create instead.
