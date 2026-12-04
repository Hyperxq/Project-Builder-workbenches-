The `Matters` navigation entry now shows the open count, for example `Matters (12)` or `Matters (0)`. While the count loads it shows just `Matters`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate`, which the pipeline runs when the session ends.

- **Count source:** `fetchOpenMattersCount` in `features/matters/api.ts` calls `/api/matters?page=1&pageSize=1&status=open`. It reads `total` from the response, so it doesn't download the matters themselves.
- **Hook:** `useOpenMattersCount` in `features/matters/queries.ts` wraps that call. `App.tsx` uses it to build the `Matters` label. The other labels are unchanged.
- **After creating a matter:** the count's query key sits under the existing `matterKeys.all`. Creating a matter already invalidates that key, so the count refreshes without further changes.
- **Mock handler:** the MSW `/api/matters` handler in `mocks/handlers.ts` now respects `status`. It also filters `total`.
- **Tests:** the new `App.test.tsx` has three cases: plain label then `Matters (12)` with `Clients` unchanged, `Matters (0)`, and `Matters (13)` after creating a matter.
