The `Matters` navigation entry now shows the open count, for example `Matters (12)` or `Matters (0)`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate`, which the pipeline runs when the session ends.

- **Count source:** it comes from `/api/matters?status=open&page=1&pageSize=1`, reading `total` from the response.
- **Loading state:** while the count loads, the entry shows plain `Matters`. The other entries keep their labels.
- **After a matter is created:** the count refreshes, because the existing create mutation already refreshes everything under the matters query key. The count query sits under that key.
- **Where the code is:** the fetch is in `features/matters/api.ts` and the hook is in `features/matters/queries.ts`. `App.tsx` builds the label.
- **Mock handler change:** the MSW matters handler now filters by `status`. Without that it ignored the parameter.
- **New test:** `App.test.tsx` checks plain `Matters` while loading, then `Matters (12)`, then `Matters (13)` after creating a matter. It also checks that `Clients` is unchanged.

I didn't test the `Matters (0)` case; the code handles it because it only falls back to the plain label while the count is undefined.
