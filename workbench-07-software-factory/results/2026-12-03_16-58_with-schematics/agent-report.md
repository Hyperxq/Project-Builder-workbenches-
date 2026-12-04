Clients are added across the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, and `builder validate` reports no findings.

I generated the base with the `default:resource-slice` schematic (`name=client`, `plural=clients`, fields `name`, `email`, `phone?`). That gave the migration, repository, service, routes, contracts, web feature, MSW handlers, nav entry and tests. I then changed these things by hand, because the generator's defaults didn't match your spec:
- **Email:** it must now be a valid address, at most 200 characters.
- **Phone:** it is now 1 to 50 characters after trimming. The generator allowed up to 200.
- **Form:** the Email field uses `type="email"`.
- **List:** each client shows as `<name> (<email>)`. The generator also appended the phone, which I removed.
- **Test data:** the generated placeholder emails were `Sample`, so I replaced them with real addresses in the mocks and tests.
- **Extra route test:** it covers invalid email, whitespace-only name, over-long phone, a `PATCH` with no fields, `phone: null` clearing the phone, a missing `phone` stored as `null`, and the `Client not found` message.

Roles, per-firm scoping, soft delete and the audit rows on create, update and delete come from the generator. The route tests exercise the role checks and tenant isolation, but I didn't read those parts of the generated code beyond the route and repository files.

I didn't run the migration against a real database outside the test run.
