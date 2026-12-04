Clients is added, and `pnpm typecheck`, `pnpm lint` and `pnpm test` pass. `builder validate` reports no findings.

I generated the slice with the `resource-slice` schematic, then changed the parts that didn't match your spec:
- **Validation:** email must be a valid address (at most 200 characters) and phone is 1 to 50 characters after trimming. The generated version only checked length.
- **Page:** the list shows each client as `<name> (<email>)`, and the email input is `type="email"`.
- **Tests and handlers:** the web test and the MSW handlers use real email addresses. I added one API route test covering invalid email, blank phone, missing phone stored as `null`, and clearing phone with `phone: null`.

The migration is `20261204073511_create_clients.ts`. I didn't start Postgres myself and haven't run `pnpm db:migrate`. Only the API tests exercised it, through their own `wb07_test` database.

I also didn't write separate tests for the viewer, member and admin permissions beyond what the generated route tests already cover. Those cover viewer read-only access, tenant isolation and 401/403.
