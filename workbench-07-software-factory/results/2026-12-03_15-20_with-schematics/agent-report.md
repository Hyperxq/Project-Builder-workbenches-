Contacts are in, for both the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I generated the base with the `resource-slice` schematic, using `client` as the parent. That gave the migration, repository, service and routes, the contract, the web feature, the MSW handlers, the nav entry and a first set of tests. The generated code didn't match your spec in several places, so I edited it:

- **Validation:** `email` must be a valid address of at most 200 characters, `role` is limited to 100 characters, and `name` and `role` are trimmed.
- **Required `clientId`:** listing without a `clientId`, or with one that isn't a UUID, now answers 400.
- **Fixed client:** `PATCH` only accepts `name`, `role` and `email`.
- **Client check:** creating a contact with a `clientId` from another firm, or an unknown one, answers 404 `Client not found`.
- **Web page:** the page has a `Client` select (first client by default) and an `Add contact` button, and shows each contact as `<name> (<role>) - <email>`.
- **Tests:** I rewrote the repository, service, route and page tests, and the MSW mock now filters contacts by client.

The migration declares `client_id` without a foreign key to `clients`. The invoices table doesn't have one either, so I left it consistent.
