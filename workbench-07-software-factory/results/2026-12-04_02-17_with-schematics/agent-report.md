Clients is added to the API and the web app, and `pnpm typecheck`, `pnpm lint`, `pnpm test` and `builder validate` all pass. `builder validate` reported no findings.

I generated the base slice with the `resource-slice` schematic, then fixed the places where it didn't match your spec:
- **Email:** the generated contract only checked for a non-empty string. It now trims the value, caps it at 200 characters and requires a valid email address.
- **Phone:** the contract allowed up to 200 characters. It now allows 1 to 50 after trimming.
- **List text:** each client shows as `<name> (<email>)`. The generated page showed the email and phone in a separate element.
- **Email input:** the web form's email input now uses `type="email"`.
- **Test data:** the generated tests and MSW handlers used `Sample` as the email. They now use real addresses such as `client1@example.com`.

Everything else follows the generated pattern.
- **Migration:** a new `clients` table.
- **Routes:** `/api/clients` with the viewer, member and admin permissions you described.
- **Page:** the Clients nav entry and page, paginated 10 per page like Matters.

I added a route test for the new validation rules: a bad email, a phone over 50 characters, a missing phone stored as `null`, clearing it with `phone: null`, and an empty PATCH.

I didn't run the web app in a browser, and the page behaviour is covered only by the MSW-based page tests.
