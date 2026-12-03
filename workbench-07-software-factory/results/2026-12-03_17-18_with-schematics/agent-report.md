Contacts are in, on the API and in the web app. `pnpm typecheck`, `pnpm lint`, `pnpm test` and `builder validate` all pass.

I generated the base with the `default:resource-slice` schematic (`name=contact`, `parent=client`, fields `name`, `role` and `email`). I then changed the generated code to match your spec:
- **Validation:** `role` is capped at 100 characters and `email` must be a valid address of at most 200. `name`, `role` and `email` are trimmed.
- **List:** `clientId` is required and must be a UUID, otherwise the answer is 400.
- **Create:** a `clientId` that isn't a client of the same firm answers 404 with `Client not found`.
- **Update:** `PATCH` no longer accepts `clientId`, so the client can't change.
- **Web page:**
  - The page has a `Client` select, with the first client selected by default.
  - The form has `Name`, `Role`, `Email` and an `Add contact` button.
  - Each contact shows as `<name> (<role>) - <email>`.
  - The list is paginated 10 per page with `Previous`, `Next` and `Page n of m`.
  - It shows `Could not load contacts.` on failure.
  - `Contacts` is in the navigation.
- **Tests:**
  - I fixed the generated API tests to use real clients, using a new `createClient` helper in `test/helpers.ts`.
  - I added tests for the missing or non-UUID `clientId`, the cross-firm 404, email and role validation, an empty `PATCH`, and a second delete answering 404.
  - I updated the page test and the MSW handlers to match the new page.

**Not tested:** I didn't add a page test for the `Could not load contacts.` message.

**Not covered:** the page's client select only loads the first 100 clients.

**Also added:** the generator also adds `GET /api/contacts/:id`, which wasn't in your spec.
