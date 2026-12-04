Clients is added across the contract, API and web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I used the repo's `resource-slice` schematic, which copies the Matters shape. It generated the migration, repository, service, routes, tests, web page, MSW handlers and nav entry. I then edited the generated code so it matches your spec:

- **Validation:** the contract checks `email` as a real email address, trimmed and at most 200 characters. `phone` is 1 to 50 characters after trimming, or `null` to clear it. The generator had given email and phone only a length check, with phone up to 200.
- **Web page:** each client is listed as `<name> (<email>)`. The generated page also showed the phone number, so I removed that. The email field is `type="email"`.
- **Mocks and tests:** I replaced the generated placeholder emails (`'Sample'`) in the mocks and tests with real addresses. I added route tests for invalid email, blank name and empty phone.

The migration is `20261204032917_create_clients.ts`.

The mock handlers still carry `phone: 'Sample'` on the sample clients. It is a valid phone string and nothing depends on it, so I left it.
