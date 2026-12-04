The `Matters` nav entry now shows the open count, e.g. `Matters (12)` or `Matters (0)`. It shows plain `Matters` while the count loads, and the other entries keep their labels. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, and `builder validate` reports no findings.

- **Count:** it comes from the existing matters list endpoint called with `status=open`, using the response's `total`. I request `pageSize=1` so only the total is fetched.
- **After creating a matter:** the count query sits under the same query key as the matters list. Creating a matter already invalidates that key, so the count refreshes without extra code.
- **Where the changes are:** `fetchOpenMatterCount` in `features/matters/api.ts`, `useOpenMatterCount` in `features/matters/queries.ts`, and the label logic in `App.tsx`.
- **Mock handler:** the MSW matters list handler now honours the `status` filter, which it ignored before. Without that, the mock would count closed matters.
- **Tests:** the new `App.test.tsx` has three tests.
  - The label is plain `Matters` while loading and then shows the count.
  - A response with no open matters shows `Matters (0)`, and the request used `status=open`.
  - Creating a matter bumps the number by one.
