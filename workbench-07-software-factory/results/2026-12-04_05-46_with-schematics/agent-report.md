The `Matters` entry in the navigation now shows the open count, for example `Matters (12)` or `Matters (0)`. While the number loads it shows just `Matters`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Count source:** it calls the existing `/api/matters` endpoint with `status=open&page=1&pageSize=1` and reads the `total` from the response. The fetch is `fetchOpenMattersCount` in `features/matters/api.ts`, with a `useOpenMattersCount` hook in `queries.ts`.
- **Update on create:** the count's query key sits under the existing matters key. Creating a matter already invalidates that key, so the count refreshes without further wiring.
- **Navigation:** `App.tsx` adds the count only to the `Matters` entry. The other entries keep their labels.
- **Mock handler:** the matters handler in `mocks/handlers.ts` now honours the `status` filter, which it didn't before.
- **Tests:** the new `App.test.tsx` covers four things:
  - the label before the count loads;
  - `Matters (12)` once it loads;
  - `Matters (0)`, with a check that the request used `status=open`;
  - `Matters (13)` after creating a matter.

I didn't use a Project Builder schematic, since this is a one-off UI change rather than a repeated pattern.
