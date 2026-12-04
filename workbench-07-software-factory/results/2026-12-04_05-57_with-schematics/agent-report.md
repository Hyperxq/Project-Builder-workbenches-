Contacts are added to the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I generated the base with the `default:resource-slice` schematic (parent `client`, fields `name`, `role`, `email`), which also did the wiring (migration, router, nav entry, MSW handlers). I then changed the generated code to match your spec:

- **Validation:** `email` must be a valid address of at most 200 characters, and `role` is capped at 100. Updates accept only `name`, `role` and `email`, with at least one required, so the client can't change.
- **Listing:** `clientId` is a required UUID on the list endpoint, so a missing or malformed one answers 400.
- **Create:** a `clientId` that isn't a client of the same firm answers 404 with `Client not found`.
- **Web page:** it follows your description, including the client select defaulting to the first client. The select loads up to 100 clients (the API's maximum page size), so a firm with more than 100 clients won't see the rest.
- **Tests:** I rewrote the generated API tests (repository, service and routes) and the page test for these rules. They cover the 400 and 404 cases, the role limits, the second delete answering 404, and one firm not seeing another's contacts.

The `contacts` table has no database foreign key to `clients`. The service checks the client exists instead, as `notes` does for matters.
