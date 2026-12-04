Clients is in: the API under `/api/clients`, a `Clients` page in the web app and a nav entry. `pnpm typecheck`, `pnpm lint`, `pnpm test` and `builder validate` all pass.

I generated the slice with the `resource-slice` schematic, then edited the generated code:

- **Validation:** the generated contract only checked length. I made `email` a valid address (at most 200 characters). I capped `phone` at 50 characters.
- **Page:** each client shows as `<name> (<email>)`. The email input is now `type="email"`.
- **Mock data:** the sample clients use real-looking emails, and `phone` is `null`.
- **Tests:** the generated tests and mocks used `'Sample'` as the email, so I replaced it with valid addresses. I added one route test covering invalid email, a phone over 50 characters, a missing phone stored as `null`, patching and clearing `phone`, and an empty `PATCH` body answering 400.

The roles and per-firm scoping come from the generated code. I only re-checked the viewer and tenant cases through the existing generated tests, not the member and admin split on delete.

I did not run `pnpm db:migrate` or `pnpm db:seed`. The API tests migrate their own test database. The new migration is `20261204025225_create_clients.ts`.
