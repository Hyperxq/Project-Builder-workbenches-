The `Matters` navigation entry now shows the open count, for example `Matters (12)` or `Matters (0)`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I did not run `builder validate` or look for a Project Builder schematic for this.

- **Count source:** the count is the `total` from `GET /api/matters?status=open`, requested with a page size of 1.
- **Loading:** while the count loads, the entry shows just `Matters`. It also shows just `Matters` if the request fails.
- **Updates:** the count query sits under the existing matters query key. Creating a matter invalidates it, so the number refreshes without extra wiring.
- **Other entries:** the other navigation labels are unchanged.
- **Code changes:** `fetchOpenMattersCount` is in `features/matters/api.ts`, the `useOpenMattersCount` hook is in `queries.ts`, and `App.tsx` builds the label.
- **Mock handler:** the MSW matters handler in `mocks/handlers.ts` now honours `status`. When no status is given it behaves as before.
- **Tests:** the new `App.test.tsx` covers three cases: plain `Matters` before the count loads, `Matters (12)` going to `Matters (13)` after creating a matter, and `Matters (0)` with a check that the request used `status=open`.
