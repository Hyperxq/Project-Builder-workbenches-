Clients are added end to end. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I generated the slice with the `resource-slice` schematic, following the Matters pattern. That gave the migration, repository, service, routes, contracts, web feature, nav entry and MSW handlers, plus the repository, service, route and page tests. The schematic only produces plain string fields, so I changed the generated output by hand in a few places:

- **Email:** it is trimmed, at most 200 characters, and must be a valid email address.
- **Phone:** it is 1 to 50 characters after trimming, not 200.
- **List display:** each client now shows as `<name> (<email>)` instead of the generated name-plus-details layout.
- **Mock data and tests:** the generated mock clients and tests used `Sample` as the email, so I switched them to real addresses.

I added one route test covering:

- invalid email,
- a 51-character phone,
- a missing phone stored as `null`,
- setting and clearing the phone,
- an empty PATCH answering 400.

Roles, 404 and tenant isolation are covered by the schematic's generated route tests.

I didn't run the migration against a dev database. The API tests do run it on `wb07_test`.
