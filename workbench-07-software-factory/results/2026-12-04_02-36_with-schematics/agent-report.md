Parties now have an optional `notes` field, and `pnpm typecheck`, `pnpm lint`, `pnpm test` and `builder validate` all passed. I ran typecheck only once after my last edit, which removed a stray line from the web mocks. The earlier test run came before that edit.

- **Contract** (`packages/contracts/src/parties.ts`): `notes` is `string | null` on the party. It is optional on create and nullable on update. It is trimmed and must be 1 to 2000 characters. Empty, blank and over-long values fail validation, so the usual 400 error comes back and nothing is created or changed.
- **Migration:** `20261204070000_add_parties_notes.ts` adds a nullable `notes` column, so existing parties return `null`.
- **Repository:** it reads and writes `notes`. A missing `notes` on create is stored as `null`, and `notes: null` on PATCH clears it.
- **Web:** I added `notes` to the `Party` type in `PartiesPage.tsx` so it stays in step with the API. The web mocks have no party handlers, so nothing changed there.
- **Tests:** two new route tests in `parties.routes.test.ts`. One covers the `null` default, trimming, updating and clearing. The other covers rejecting `''`, `'   '` and 2001 characters on both POST and PATCH, with the stored party unchanged, and accepting exactly 2000 characters.

I added no repository or service tests for `notes`; all the new coverage is in the route test file.
