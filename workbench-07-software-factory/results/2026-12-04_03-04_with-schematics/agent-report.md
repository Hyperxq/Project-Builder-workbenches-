The `Matters` navigation entry now shows the open count, for example `Matters (12)` or `Matters (0)`. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings. I didn't use a schematic, since this was a small change to existing web code.

- **Count source:** it calls the existing `/api/matters` endpoint with `status=open` and `pageSize=1`, and shows the `total` from the response.
- **Loading:** until the count arrives, the entry shows just `Matters`. The other entries keep their labels.
- **After creating a matter:** the count query sits under the same query key as the matters list. The existing invalidation when a matter is created therefore refreshes the count too.
- **Where the code is:** the fetch is in `features/matters/api.ts` and the hook in `features/matters/queries.ts`. `App.tsx` builds the label.
- **Mock handler:** the MSW matters handler in `mocks/handlers.ts` ignored the `status` filter. It now applies it, so tests exercise the real filtering.

I added `apps/web/src/App.test.tsx` with three tests:
- The plain label shows while loading, then `Matters (12)`, and `Clients` keeps its label.
- The request carries `status=open`, and a zero total renders as `Matters (0)`.
- Creating a matter increases the count by one.
