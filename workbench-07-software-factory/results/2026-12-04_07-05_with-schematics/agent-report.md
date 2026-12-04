Clients are added across the API and the web app. `pnpm typecheck`, `pnpm lint`, `pnpm test` and `builder validate` all pass.

I generated the slice with the repo's `resource-slice` schematic (fields `name`, `email`, `phone?`), then adjusted what it produced:

- **Contract:** `email` is validated as an email address and trimmed, with a 200-character cap. `phone` is 1 to 50 characters after trimming. `PATCH` accepts `phone: null` to clear it, and a missing `phone` on create is stored as `null`.
- **Web page:** each client shows as `<name> (<email>)`, replacing the generated `email · phone` line, so phone isn't shown in the list.
- **Tests:** I switched the generated tests and mock data from the placeholder email `Sample` to real email addresses. I added a route test for invalid input, an empty phone, a missing phone and an empty `PATCH`.

I didn't test the 100 `pageSize` limit or 404 responses for another firm's clients beyond what the generated tests already cover.

The migration is `apps/api/src/db/migrations/20261204070538_create_clients.ts`. Nothing is committed.
