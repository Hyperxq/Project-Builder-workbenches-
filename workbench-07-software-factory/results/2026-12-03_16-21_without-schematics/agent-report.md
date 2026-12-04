`GET /api/clients/:id/parties` is in place, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Listing:** it returns `{ items, page, pageSize, total }`, newest first. Items have the same shape as the other party endpoints, including `matterId`. Parties of unlinked or deleted matters are left out. Deleted parties are also left out, which you didn't ask for but seemed right.
- **Access:** the route uses `clients:read`, so viewers can call it. It answers 401 without credentials and 403 for a non-member. An unknown client or one from another firm gets 404 `Client not found`, and a non-UUID `:id` gets 400.
- **Where the code lives:**
  - A new `listByClient` query in `parties.repository.ts`.
  - `listClientParties` in `clients.service.ts`.
  - The route in `clients.routes.ts`.
  - `ClientPartiesQuery` and `ClientPartyPageSchema` in the contracts package.
- **Tests:** I added repository, service and route tests, all in the clients module's existing test files. They cover ordering, pagination, the exclusions, tenant isolation, the empty page, and the 400, 401, 403 and 404 cases.
- **Page size:** the default `pageSize` is 25, the same as the other list endpoints.
