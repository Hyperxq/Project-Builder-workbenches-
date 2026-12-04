`GET /api/clients/:id/parties` is in place, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. `builder validate` came back with no findings.

- **Behaviour:** it lists the parties of every non-deleted matter linked to the client, newest first. It returns `{ items, page, pageSize, total }` with the usual `page` and `pageSize` parameters. Each item is a party with its `matterId`.
- **Auth and errors:**
  - An unknown client, or one from another firm, answers 404 with `Client not found`.
  - An `:id` that isn't a UUID answers 400.
  - The route uses `clients:read`, so viewers can use it. No credentials give 401, and a user outside the firm gets 403.
- **Where the code is:**
  - The route is in `clients.routes.ts` and calls `listClientParties` in the parties service.
  - The query is `listByClient` in the parties repository. It joins matters and filters by tenant and soft-delete.
  - The contract additions (`ClientPartiesQuery` and `ClientPartiesPageSchema`) are in `packages/contracts/src/parties.ts`.
- **Tests:** I added route, service and repository tests. The route tests cover:
  - newest-first ordering
  - paging
  - exclusion of unlinked and deleted matters
  - the empty page
  - the 404, 400, 401 and 403 cases

I also noticed that the existing party `DELETE` route removes rows outright instead of soft-deleting them. I left it alone, but it means parties removed that way won't be hidden by the soft-delete filter because they're gone entirely.
