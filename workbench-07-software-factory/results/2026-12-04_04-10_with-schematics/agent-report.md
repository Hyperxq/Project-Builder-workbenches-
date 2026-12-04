The `Matters` entry in the navigation now shows the open count, for example `Matters (12)`, and `Matters (0)` when there are none. While the number loads it shows just `Matters`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Where the number comes from:** a new `fetchOpenMattersCount` in `features/matters/api.ts` calls `/api/matters` with `status=open&page=1&pageSize=1` and reads the `total` from the response. A new `useOpenMattersCount` hook in `queries.ts` wraps it.
- **Updating after a create:** the count's query key sits under the existing matters keys, so the invalidation that `useCreateMatter` already does refreshes it.
- **Navigation:** `App.tsx` adds the count only to the `Matters` entry. The other entries keep their labels.
- **Mock handler:** the MSW matters handler in `mocks/handlers.ts` ignored `status`. It now filters by it and reports the filtered total.
- **Tests:** the new `App.test.tsx` checks that the label is plain `Matters` before the count loads. It then checks for `Matters (12)` and for `Matters (13)` after creating a matter. It also checks that `Parties` is unchanged.

I didn't write a test for the `Matters (0)` case. The mock data always has 12 open matters, so I'd have to override the handler for that.

I didn't use the `pbuilder` schematics, since this was a small change to existing code rather than a new resource.
