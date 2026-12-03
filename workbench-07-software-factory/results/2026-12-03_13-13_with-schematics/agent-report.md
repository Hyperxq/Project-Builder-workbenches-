Clients is added end to end: `/api/clients` with the five endpoints, and a Clients page in the nav. `pnpm typecheck`, `pnpm lint`, `pnpm test` (66 tests) and `builder validate` all pass. Nothing is committed.

I generated the skeleton with the repo's `resource-slice` schematic (`--name=client --plural=clients --fields='name:string,email:string,phone:string?'`), then corrected what it doesn't know about:

- **Contract** (`packages/contracts/src/clients.ts`): name is trimmed and 1–200 characters. Email is trimmed and must be a valid address of at most 200 characters. Phone is trimmed and 1–50 characters, and `phone: null` is accepted on update to clear it.
- **Page**: each client shows as `<name> (<email>)`. A whitespace-only phone is left out rather than sent and rejected.
- **Tests**: the generated placeholder values (`Sample` as an email) are replaced with valid data. The API tests cover the role matrix, phone null handling, trimming, newest-first paging, the 20/100 page-size limits, validation cases and 404 `Client not found`. The web tests cover the heading, loading and error states, paging, create with and without a phone, and the request body.

The migration is `20261203131403_create_clients.ts`, and `resetDb` now truncates `clients`. Existing Matters and Parties code is unchanged.
