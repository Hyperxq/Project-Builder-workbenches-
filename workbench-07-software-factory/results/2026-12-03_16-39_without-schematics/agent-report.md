The `Matters` navigation entry now shows the open count, for example `Matters (12)` or `Matters (0)`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Count source:** it requests `/api/matters?page=1&pageSize=1&status=open` and reads `total` from the response. The new `fetchOpenMatterCount` and `useOpenMatterCount` follow the `api.ts` / `queries.ts` split from AGENTS.md.
- **Loading state:** until the count arrives, the entry shows just `Matters`. The other entries keep their labels.
- **Updates on create:** the count query sits under the existing `matterKeys.all` key. Creating a matter already invalidates that key, so the count refetches.
- **Mock handler:** I changed the MSW matters handler in `mocks/handlers.ts` to filter by `status`. It ignored the parameter before, so the count would have been wrong in tests.
- **Tests:** the new `apps/web/src/App.test.tsx` has three tests:
  - The loading label, then `Matters (12)`, with `Clients` unchanged.
  - `Matters (0)` for an empty result, plus a check that the request carries `status=open`.
  - The count going up by one after a matter is created.

The nav change is in `App.tsx`.
