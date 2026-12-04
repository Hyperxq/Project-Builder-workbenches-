Clients are now in the app, with the `/api/clients` endpoints, a `Clients` nav entry and page, and tests. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the `resource-slice` schematic, which generates a resource the same way Matters is built. That covered the migration, repository, service, routes, contracts, web feature, mock handlers and tests. I then changed the generated code where it didn't match your spec:

- **Email:** the contract now trims it, caps it at 200 characters and requires a valid address. The page's email input is `type="email"`.
- **Phone:** the generated limit was 1 to 200 characters. I set it to 1 to 50 after trimming.
- **List rows:** each client shows as `<name> (<email>)`. The generated page showed the email and phone in a separate line, so I replaced that.
- **Mock data:** the generated mocks used `Sample` as the email, which the new validation rejects. I switched them to `clientN@example.com` and `phone: null`.
- **Added test:** one routes test covers an invalid email returning 400, phone trimming, `phone: null` clearing it, and an empty PATCH returning 400.

The migration is `20261204063638_create_clients.ts`. I did not run `pnpm db:migrate` against a real database. The API tests ran against their own `wb07_test` database.

I didn't write specific tests for the role limits or for a client from another firm returning 404. The generated routes tests, modeled on the Matters ones, check that viewers can't create and that other tenants' clients are hidden.
