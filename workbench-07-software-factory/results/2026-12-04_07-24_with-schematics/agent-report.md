Contacts are in, with the API under `/api/contacts` and the web page behind a new `Contacts` navigation entry. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the `default:resource-slice` generator, which scaffolds the whole resource, and then edited its output to match your spec:

- **Validation:**
  - `name` is trimmed, 1–200 characters.
  - `role` is trimmed, 1–100 characters.
  - `email` must be a valid address, at most 200 characters.
- **Create:** a `clientId` that isn't a client of the same firm answers 404 `Client not found`.
- **List:** `clientId` is required and must be a UUID, otherwise 400.
- **Update:** the client can't change. A `clientId` sent in a PATCH is ignored, and a PATCH with nothing else in it answers 400.
- **Web page:** it has the `Client` select (first client selected by default), the `Name`, `Role` and `Email` fields, the `Add contact` button, and the list. Each contact reads `<name> (<role>) - <email>`, 10 per page, with `Previous`, `Next`, `Page <n> of <total pages>` and `Could not load contacts.` on failure.
- **Tests:** the API repository, service and route tests and the page test are rewritten around real clients. They cover tenant isolation, the 404s, the 400 cases and pagination. I did not add tests for the viewer, member and admin permissions beyond the generated viewer test.

The generator also added a `GET /api/contacts/:id` endpoint, which you didn't ask for. I left it in, and the route tests use it to check that deleted and other-firm contacts return 404.
