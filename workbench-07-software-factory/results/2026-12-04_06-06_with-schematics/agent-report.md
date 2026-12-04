Clients is added as specified, with the API under `/api/clients` and a `Clients` page in the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I used the `resource-slice` schematic to generate the scaffold: migration, repository, service, routes, contracts, web feature, MSW handlers, nav entry and tests. It had no email field type and its default length limits didn't match your spec. So I changed these by hand:
- **Validation:** `email` is trimmed, at most 200 characters, and checked as a valid address. `phone` is 1 to 50 characters after trimming. The form's email input also uses `type="email"`.
- **List display:** each client shows as `<name> (<email>)`, replacing the generated name, email and phone layout.
- **Tests and mock data:** the placeholder `Sample` emails in the generated tests and MSW data are now valid addresses. I added a route test covering these cases:
  - an invalid email returns 400;
  - a phone over 50 characters returns 400;
  - a missing phone is stored as `null`;
  - `phone: null` clears the phone;
  - an empty PATCH returns 400.

The migration is `20261204060722_create_clients.ts`. I didn't try it against a database outside the test run.
