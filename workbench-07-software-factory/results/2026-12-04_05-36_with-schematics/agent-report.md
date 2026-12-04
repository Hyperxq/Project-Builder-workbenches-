Clients are added end to end: API under `/api/clients`, the `Clients` page and nav entry in the web app, and tests. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I generated the module with the repo's `resource-slice` schematic, then edited the output to match your spec. The edits were:

- **Validation:** the generated contract treated `email` as a plain string and allowed `phone` up to 200 characters. `email` is now trimmed, at most 200 characters and a valid address, and `phone` is limited to 1–50 characters after trimming.
- **List display:** the generated page showed the name and email in separate elements. Each client now shows as `<name> (<email>)`.
- **Test data:** I changed the generated tests and MSW mocks to use real email addresses.
- **Extra API test:** I added a route test covering an invalid email (400), a missing phone stored as `null` (201), and an empty patch (400).

I did not add route tests for the 404 message or the admin-only delete beyond what the generator produced.

The `phone` and `email` columns in the new migration are plain `text`, so the length limits are enforced only by the Zod contract, not the database.
