The `Matters` nav entry now shows the open count, for example `Matters (12)` or `Matters (0)`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I did not run `builder validate`, which the pipeline runs when the session ends.

- **Source of the count:** it comes from the existing matters list endpoint with `status=open`. I read the `total` from a request with `pageSize=1`, so only one matter comes back with it.
- **While loading:** the label is just `Matters`.
- **After a matter is created:** the count refreshes, because creating a matter already invalidates all the matters queries and the count query is one of them.
- **Other entries:** they keep their labels.

To support this I added an optional `status` filter to `fetchMatters` in `features/matters/api.ts`. I also made the mock matters handler in `mocks/handlers.ts` honour `status`, since it ignored it before.

The new tests are in `apps/web/src/App.test.tsx`. They cover the plain label while loading, `Matters (12)` with the `status=open` request, `Matters (0)`, and the count going up by one after a matter is created.

The nav change itself is in `App.tsx`, and the new count hook is in `features/matters/queries.ts`.
