Clients are now in the app, API and web. `pnpm typecheck`, `pnpm lint`, `pnpm test` and `builder validate` all pass, and validate reported no findings.

I generated the base with the `default:resource-slice` schematic, then adjusted its output to your spec. The generated code treated all three fields as plain strings, so I changed two things:
- **Contract:** `email` is now trimmed, at most 200 characters, and must be a valid email. `phone` is 1 to 50 characters after trimming. `PATCH` accepts `phone: null` to clear it and rejects an empty body.
- **Web page:** the list shows each client as `<name> (<email>)`, and the Email input is `type="email"`.

Everything else is what the schematic produced:
- a migration for the `clients` table;
- a repository, service and routes with the `clients:read/create/update/delete` access checks;
- an audit row for each create, update and delete;
- the mount under `/api/clients`;
- the `Clients` nav entry and page (10 per page, loading and error messages);
- the MSW handlers.

The migration is `apps/api/src/db/migrations/20261203153111_create_clients.ts`.

I fixed the placeholder `'Sample'` values the schematic put in its tests. I also added route tests for email and phone validation, trimming, clearing the phone, the empty `PATCH` body and the `Client not found` message. They also check that members can update but not delete.

The web page only lists and creates clients, as you described. There's no update or delete in the UI.
