Contacts are in for the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I used the `resource-slice` schematic (`--name=contact --plural=contacts --fields=name:string,role:string,email:string --parent=client`) and then changed its output to fit your spec. The generated version had defaults that didn't match it:

- **Validation:** the contract uses `role` max 100 characters and `email` as a trimmed, valid address of at most 200 characters.
- **Client rules:** `clientId` is required on the list (400 if missing or not a UUID). Creating a contact with a client from another firm answers 404 `Client not found`. The client can't be changed on PATCH: a `clientId` in the body is ignored, not rejected.
- **Migration:** I added a foreign key from `contacts.client_id` to `clients`.
- **Web page:** the generated page had a free-text "Client id" field and the wrong button label. It now has the `Client` select (first client by default), the `Add contact` button, and `<name> (<role>) - <email>` rows. Pagination (10 per page) and the `Could not load contacts.` message work as specified. It is modelled on the Invoices page.
- **Tests:** I rewrote the generated ones to use real clients through a new `createClient` test helper. They cover roles, cross-firm access, validation, newest-first order, a second delete answering 404, and the page's pagination and error state.

The API's default page size is 25 when the client doesn't pass `pageSize`. The web page asks for 10.

The generator also added a `GET /api/contacts/:id` route you didn't ask for. I left it in, because the other resources have the same route.
