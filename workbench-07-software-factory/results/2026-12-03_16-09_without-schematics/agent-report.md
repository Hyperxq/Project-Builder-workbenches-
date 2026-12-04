The `Matters` navigation entry now shows the open-matter count, for example `Matters (12)` or `Matters (0)`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Count source:** it comes from the existing `/api/matters` list endpoint, called with `status=open` and `pageSize=1`. The count is the `total` field of that response.
- **Loading and other entries:** while the count loads, the entry shows just `Matters`. The other navigation entries keep their labels.
- **Updates after create:** the count sits under the same query key as the matters list. Creating a matter already invalidates that key, so the count refreshes on its own.
- **Code:** the fetch is `fetchOpenMatterCount` in `features/matters/api.ts`, wrapped by a `useOpenMatterCount` hook in `queries.ts`. `App.tsx` uses the hook to build the label.
- **Mock handler:** the matters handler in `mocks/handlers.ts` ignored `status` before. It now filters on it, so the mock matches the real endpoint.
- **Tests:** the new `apps/web/src/App.test.tsx` has two tests:
  - The first checks that the entry goes from `Matters` to `Matters (12)`, that `Clients` is unchanged, and that the count becomes `Matters (13)` after creating a matter.
  - The second checks that it shows `Matters (0)` when none are open and that the request carries `status=open`.
