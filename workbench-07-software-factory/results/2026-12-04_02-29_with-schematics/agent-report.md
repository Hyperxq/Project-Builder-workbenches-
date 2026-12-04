The `Matters` navigation entry now shows the open count, e.g. `Matters (12)` or `Matters (0)`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate` after the code changes, only before them, when it reported no findings.

- **Count:** it comes from the existing `/api/matters` endpoint called with `status=open` and `pageSize=1`. The nav reads the `total` from that response, so it never fetches the full list.
- **Loading and updates:** until the count arrives the entry shows plain `Matters`. The count query shares the matters query key, so creating a matter refetches it automatically.
- **Other entries:** their labels are unchanged.
- **Code changes:**
  - `fetchMatters` in `features/matters/api.ts` takes an optional `status`.
  - A new `useOpenMattersCount` hook is in `features/matters/queries.ts`.
  - `App.tsx` uses that hook to build the label.
- **Mock handler:** the MSW `/api/matters` handler in `mocks/handlers.ts` now filters by `status`. It ignored that parameter before, so without this the count test couldn't tell open from closed.
- **Tests:** the new `App.test.tsx` covers four cases: `Matters (12)` with other labels intact, plain `Matters` while loading, `Matters (0)`, and the count going to 13 after a matter is created.
