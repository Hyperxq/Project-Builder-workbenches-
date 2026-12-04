Parties now have an optional `notes` field. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

- **Stored and returned:** a new migration adds a nullable `notes` column. Every party the API returns includes `notes`, and parties that existed before the change return `null`.
- **Create and update:** `POST /api/parties` accepts an optional `notes`, and a missing one is stored as `null`. `PATCH /api/parties/:id` accepts `notes`, and `notes: null` clears it.
- **Validation:** `notes` is trimmed and must be 1 to 2000 characters. An empty, blank or longer value answers 400 in the usual error format and changes nothing.
- **Create schema moved:** the create-party schema used to live in the routes file, so I moved it into `packages/contracts/src/parties.ts`, which is where rule V7 says request shapes belong.
- **Tests:** new tests cover the repository (default `null`, storing, clearing) and the routes (defaulting, trimming, update, clear, and the 400 cases for both POST and PATCH).

The web app is unchanged.
