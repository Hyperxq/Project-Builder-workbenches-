The `Matters` nav entry now shows the open count, for example `Matters (12)` or `Matters (0)`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate`.

- **Count source:** it calls the existing matters list endpoint with `status=open&page=1&pageSize=1` and uses the `total` from the response. The fetch is in `features/matters/api.ts` and the hook is in `queries.ts`.
- **Loading:** the label is plain `Matters` until the count arrives.
- **After creating a matter:** the count query uses a key under the existing matters key. The existing invalidation on create therefore refreshes it.
- **Other entries:** their labels are unchanged.
- **Mock handler:** the `/api/matters` mock in `mocks/handlers.ts` now honours the `status` filter, so tests see a real filtered total.
- **Tests:** the new `apps/web/src/App.test.tsx` checks the plain label while loading, then the count (and that the request includes `status=open`), `Matters (0)`, and the count going up by one after a matter is created. It also checks that `Clients` keeps its label.
