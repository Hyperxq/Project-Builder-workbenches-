The `Matters` navigation entry now shows the open-matter count, for example `Matters (12)` or `Matters (0)`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I wrote the code by hand because no Project Builder schematic fit a change this small.

- **Count source:** it comes from the existing `/api/matters` endpoint with `status=open`. The request asks for one item per page and reads the `total` from the response, so it doesn't download the whole list.
- **Loading state:** while the count loads, the entry shows just `Matters`. The other entries keep their labels.
- **After creating a matter:** the count refreshes, because creating a matter already invalidates every matters query.
- **Code:**
  - `fetchMatters` in `features/matters/api.ts` now accepts an optional `status`.
  - There is a new `useOpenMattersCount` hook in `features/matters/queries.ts`.
  - `App.tsx` uses it to build the label.
- **Mock handler:** the matters handler in `mocks/handlers.ts` now filters by `status`, which the new tests need.
- **Tests:** I added `apps/web/src/App.test.tsx`. It checks four things:
  - the label is plain `Matters` before the count loads;
  - the count appears as `Matters (12)`;
  - an empty list gives `Matters (0)` and the request carries `status=open`;
  - creating a matter moves the count from 12 to 13.
