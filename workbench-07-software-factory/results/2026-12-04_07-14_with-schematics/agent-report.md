The `Matters` nav entry now reads `Matters (N)`, where N is the number of open matters. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate` or the pbuilder schematics.

- **Count:** a new hook calls the existing matters list endpoint with `status=open&pageSize=1` and uses the `total` from the response. It's in `features/matters/api.ts` and `queries.ts`, following the fetch-in-`api.ts` rule.
- **Loading state:** while the count loads, the entry shows just `Matters`. The other entries keep their labels.
- **After creating a matter:** the count query sits under the same query-key prefix that creating a matter already invalidates. I didn't change the create code.
- **Mock handler:** I changed the MSW `GET /api/matters` handler in `mocks/handlers.ts` to honour `status`. Before, it ignored the filter and always returned all matters.
- **Tests:** the new `apps/web/src/App.test.tsx` covers three cases:
  - The plain label while loading, then `Matters (12)`.
  - `Matters (0)` when the endpoint returns no open matters, which also checks that the request sends `status=open`.
  - The count going up by one after a matter is created.
