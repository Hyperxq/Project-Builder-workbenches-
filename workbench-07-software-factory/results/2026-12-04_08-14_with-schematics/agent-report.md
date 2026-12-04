The `Matters` nav entry now shows the open-matter count, for example `Matters (12)` or `Matters (0)`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate`, and I didn't use any of the Project Builder schematics.

- **Count source:** it comes from the existing `GET /api/matters` endpoint, called with `status=open` and `pageSize=1`. The count is the `total` field in the response. A new `fetchOpenMattersCount` in `features/matters/api.ts` makes the call and a `useOpenMattersCount` hook in `queries.ts` wraps it, so the fetch stays in `api.ts` as the rules require.
- **Loading:** `App.tsx` shows plain `Matters` until the count arrives, and the other entries keep their labels.
- **After a matter is created:** the count query sits under the same query key prefix as the other matters queries. The existing invalidation in `useCreateMatter` therefore refreshes it, with no extra code.
- **Mock handler:** the MSW `GET /api/matters` handler in `mocks/handlers.ts` previously ignored `status`. It now filters by it, so tests see realistic totals.

I added `apps/web/src/App.test.tsx` with three tests:
- The label is plain `Matters` while loading, then `Matters (N)`, and `Clients` keeps its label.
- The request sends `status=open`, and a total of 0 renders `Matters (0)`.
- Creating a matter raises the count by one.
