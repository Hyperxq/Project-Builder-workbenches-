The `Matters` nav entry now shows the open count, for example `Matters (12)` or `Matters (0)`. While the count loads it shows plain `Matters`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Count source:** it comes from `/api/matters?status=open` with `pageSize=1`, reading `total` from the response. The new hook is `useOpenMattersCount` in `features/matters/queries.ts`.
- **After create:** the count query is keyed under the existing matters key, so creating a matter refreshes the count without any extra code.
- **Other entries:** their labels are unchanged.
- **Mock change:** the MSW `/api/matters` handler in `mocks/handlers.ts` now filters by `status`. Before, it ignored that parameter.
- **Tests:** the new `App.test.tsx` covers the loading label, `Matters (12)`, `Matters (0)`, and the count going to 13 after a matter is created.

I didn't run `builder validate`, which the pipeline runs when the session ends.
