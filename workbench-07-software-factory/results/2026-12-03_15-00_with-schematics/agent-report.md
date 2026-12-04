Clients is added across the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I used the `resource-slice` schematic with fields `name`, `email` and an optional `phone`. It generated the table migration, repository, service, routes, contracts, web feature, MSW handlers, nav entry and tests, following the Matters pattern. I then edited the output because the generated code didn't match your spec:

- **Validation:** `email` must be a valid email address of at most 200 characters. `phone` is 1 to 50 characters after trimming, and `null` clears it on update.
- **Page:** each list item reads `<name> (<email>)`, and the email input has `type="email"`.
- **Tests:** I replaced the placeholder `'Sample'` email values in the generated tests with real addresses. I added a route test for email and phone validation, clearing the phone, an empty PATCH returning 400, and a member getting 403 on delete.

I haven't run the migration against a real database. The API tests did apply it to their own test database and passed.

The generated service also writes an audit-log row for each create, update and delete, as the Matters service does.
