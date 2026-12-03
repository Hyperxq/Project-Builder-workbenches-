`GET /api/clients/:id/parties` is in place. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I did not run `builder validate`, and I didn't use a Project Builder schematic. I wrote the endpoint by hand, following the clients module.

- **What it returns:** parties of the client's linked matters, newest first, as `{ items, page, pageSize, total }`. Each item has the usual party fields plus `matterId`. Parties of deleted matters or of another client's matters are left out.
- **Errors and access:**
  - An unknown client, or one from another firm, gives 404 `Client not found`.
  - A non-UUID `:id` gives 400.
  - It uses `clients:read`, so viewers can call it.
  - 401 and 403 behave as on the other client routes.
- **Where the code is:** the query is `listByClient` in `parties.repository.ts`, and the check that the client exists is in `clients.service.ts`. The route is in `clients.routes.ts`.
- **Tests:** the route tests cover ordering, pagination, viewer access, the empty page, 404, 400, 401 and 403. I also added one repository test and one service test.

The party items come out the same way as `PartySchema` in the contracts (same fields, `notes` as `null` when empty).
