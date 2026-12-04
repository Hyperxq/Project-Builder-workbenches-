Clients is in the app: the `/api/clients` endpoints, a migration for the table, and a `Clients` page in the navigation. `pnpm typecheck`, `pnpm lint` and `pnpm test` all exit 0. The suite now has 49 API tests (up from 23) and 6 web tests (up from 2).

It follows the Matters layout from AGENTS.md:

- **Contract** (`packages/contracts/src/clients.ts`): the client schema, create and update inputs, list query and page schema. Name and phone are trimmed before the length checks; email is trimmed, then validated and capped at 200.
- **Migration** (`20260101000007_create_clients.ts`): a new file, since existing migrations are append-only. `resetDb` now truncates `clients` too.
- **Repository, service, routes**: reads and writes go through `scoped()`, and every mutation writes an audit row in the same transaction. Routes use `requireAuth` and `requireAccess('clients:<verb>')`, so viewers only read, members also create and update, and admins delete. Missing or deleted clients return 404 `Client not found`.
- **Web**: `features/clients/` (api, queries, `ClientsPage`, test), MSW handlers, and a `Clients` entry in `App.tsx`.

Choices the spec didn't settle:

- **Create also accepts `phone: null`** as "no phone", as well as omitting it. The form sends nothing when the phone field is blank.
- **Email uniqueness is not enforced.** The spec didn't ask for it, so two clients can share an address within a firm.
- **The page shows no error when a create fails**, matching Matters. The form simply keeps its values.

I did not change the seed data, so a fresh database has no sample clients.
