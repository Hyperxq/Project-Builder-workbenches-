Clients is added to the API and the web app, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

I generated the slice with the `resource-slice` schematic, using the fields `name`, `email` and `phone?`. It follows the Matters shape. That means a migration, repository, service, routes, contracts, the web page and nav entry, and tests at each layer. Then I changed what the generator got wrong or left out:

- **Validation:** the generated contract didn't match your rules. `email` is now checked as a valid address (at most 200 characters), and `phone` is limited to 1–50 characters instead of 1–200.
- **List text:** the page now shows each client as `<name> (<email>)`. The generator rendered the name with the email and phone beside it.
- **Email field:** it is now a browser email input.
- **Test data:** the generated tests and the web mock used `Sample` as an email, which is no longer valid. I replaced it with real-looking addresses.
- **Extra test:** I added a route test covering four cases. It rejects an invalid email and a 51-character phone with 400. It stores a missing phone as `null`. It rejects an empty `PATCH` with 400.

I didn't run `pnpm db:migrate` against a real database. The API tests create their own `wb07_test` database and ran the new migration there.

The migration is `apps/api/src/db/migrations/20261204050504_create_clients.ts`.
