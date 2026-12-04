Clients is added across the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, and `builder validate` reports no findings.

I generated it with the `resource-slice` schematic (Matters-shaped), then corrected what it got wrong:
- **Validation:** the schematic only knows plain strings. I changed `email` to a real email check capped at 200 characters, and `phone` to 1–50 characters after trimming.
- **List display:** the web list now shows each client as `<name> (<email>)`. The email input is `type="email"`.
- **Generated tests:** the generated tests used `Sample` as the email, which the new check rejects. I replaced it with `a@example.com` and made the web test match the new list text.
- **New route test:** it covers an invalid email (400), an empty PATCH (400), and a missing `phone` stored as `null`.

I did not run the migration against a real database. The API tests do create and migrate their own `wb07_test` database, and they pass. The new migration is `20261204040031_create_clients.ts`.
