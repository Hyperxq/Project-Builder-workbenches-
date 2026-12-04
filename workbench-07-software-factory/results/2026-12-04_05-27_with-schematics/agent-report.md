`GET /api/clients/:id/parties` is in place. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Listing:** It returns `{ items, page, pageSize, total }`, newest first. Each item has the same fields as the other party endpoints, including `matterId`. Parties of matters linked to other clients, parties of deleted matters, and soft-deleted parties are left out.
- **Errors:** A client with no linked matters returns an empty page. An unknown client, or one from another firm, returns 404 `Client not found`. A non-UUID `:id` returns 400.
- **Access:** It uses `clients:read`, so viewers can call it. A missing login gives 401 and a non-member gives 403.

I added `listParties` to `clients.repository.ts`, `listClientParties` to `clients.service.ts`, and the route to `clients.routes.ts`. I did not use the `resource-slice` schematic. It is built for new resources, and this change adds one endpoint to an existing one.

I wrote the party fields out in the clients repository. The existing party mapping lives inside `parties.routes.ts` and can't be imported from there without breaking the "no SQL in routes" rule, so the two copies need to stay in step.

I added tests to the existing clients repository, service and route test files.
