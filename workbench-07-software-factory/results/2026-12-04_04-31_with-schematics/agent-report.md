Clients are now in the API and the web app. `pnpm typecheck`, `pnpm lint`, `pnpm test` and `builder validate` all pass.

I generated the slice with the `resource-slice` schematic, using the fields `name`, `email` and `phone?`. Then I fixed the places where its output didn't match your spec:

- **Email:** it is validated as a real email address, max 200 characters. The generated code only checked length.
- **Phone:** it is trimmed, 1 to 50 characters, and `phone: null` clears it. The generated limit was 200.
- **List display:** each client shows as `<name> (<email>)`. The generated page showed the name with email and phone beside it.
- **Email field:** the form's email input is now `type="email"`.
- **Test data:** the generated tests and mock data used `Sample` as an email, which is no longer valid. I replaced it with proper addresses.

I added a route test for email and phone validation, trimming, clearing the phone with `null`, and rejecting an empty PATCH. The generated repository, service, route and page tests cover the rest.

The schematic created a new migration, `20261204043202_create_clients.ts`, for the `clients` table. I did not run `pnpm db:migrate`. The API tests migrate their own test database.
