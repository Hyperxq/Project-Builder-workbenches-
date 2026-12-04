Contacts are in, across the API, the web page and the tests. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, and `builder validate` reported no findings.

I generated the slice with the `resource-slice` schematic (`contact`, parent `client`) and then adapted it to your spec. The generated version wasn't right in these places:
- **Validation:** `role` is limited to 100 characters, and `email` must be a valid address of at most 200. `PATCH` rejects `clientId`, so a contact's client can't change.
- **Listing:** `clientId` is required and must be a UUID, otherwise the answer is 400.
- **Creating:** a `clientId` that isn't a client of the same firm answers 404 `Client not found`.
- **Web page:** it has the `Client` select (first client by default, reset to page 1 on change), the `Add contact` form, and the `<name> (<role>) - <email>` list with pagination.

Things you might trip over:
- **Client list size:** the page loads at most 100 clients for the select, since it reuses the existing clients list with `pageSize` 100.
- **Client reference:** the migration doesn't put a database foreign key on `client_id`. The client check is done in the service, as Notes do for matters.
- **Tests:** I added route tests for the 400, 404 and delete cases. One existing test had to change: creating a contact for another firm's client now correctly answers 404, so it creates a client in that firm first.
