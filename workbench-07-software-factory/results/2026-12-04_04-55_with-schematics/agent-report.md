`GET /api/clients/:id/parties` is in place and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. `builder validate` reports no findings. I didn't run a Project Builder schematic for this; I wrote it by hand.

- **Query:** the parties repository does the lookup. It takes parties of non-deleted matters whose `clientId` is the client, ordered newest first with the party id as a tiebreak. Soft-deleted parties are left out too.
- **Client check:** the service looks the client up in the caller's firm first. An unknown client or one from another firm gives 404 `Client not found`.
- **Route:** it sits in `clients.routes.ts` behind `requireAuth` and `requireAccess('clients:read')`, so viewers can use it. It reuses `ClientIdParam` and `ClientListQuery`, so a non-UUID `:id` gives 400 and `page` and `pageSize` work as elsewhere.
- **Items:** each one has the same shape as the other party endpoints, including `matterId`.

The tests are in a new file, `clients/clients-parties.routes.test.ts`. They cover newest-first order, pagination and exclusion of unlinked matters, deleted matters and deleted parties. They also cover the empty page, 404 for unknown and foreign clients, 400, 401 and 403.

I didn't add tests to the existing parties repository and service test files, even though AGENTS.md (V8) asks for them per module. The new repository and service functions are covered only through the route tests.
