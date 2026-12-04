Contacts are in, on both the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings. I deleted an unused import from the routes test after the last test run, then re-ran only `pnpm lint`, which came back clean.

I generated the slice with the `default:resource-slice` schematic (`--parent=client`), then fixed what it got wrong against your spec:
- **Validation:** `role` is capped at 100 characters, and `email` must be a valid address of at most 200 characters.
- **List query:** `clientId` is required and must be a UUID, otherwise the answer is 400.
- **Client check:** creating a contact with an unknown client, or one from another firm, answers 404 `Client not found`.
- **Immutable client:** `PATCH` ignores `clientId`, so a contact cannot move to another client.
- **Web page:** a `Client` select listing clients by name, with the first one selected by default. It has `Name`, `Role` and `Email` fields and an `Add contact` button. Contacts show as `<name> (<role>) - <email>`, paginated 10 per page. It shows `Could not load contacts.` on failure.

I added a database foreign key from contacts to clients, in the new migration the schematic generated. The schematic also generated a `GET /api/contacts/:id` route, which you didn't ask for, and I left it in.

I rewrote the generated repository, service, route and page tests, which used placeholder data. They now use real clients and cover the validation, roles, cross-firm 404 and double delete. The page test covers the default client and the list format.

The page loads only the first 100 clients into the select. A firm with more than that would not see the rest.
