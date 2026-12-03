The `Matters` navigation entry now shows the open count, for example `Matters (12)` or `Matters (0)`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Count source:** it comes from the existing matters list endpoint, requested with `status=open` and `pageSize=1`. The label uses the `total` from that response. I added `fetchOpenMattersCount` in `features/matters/api.ts` and `useOpenMattersCount` in `queries.ts`.
- **Loading:** the label stays plain `Matters` until the number arrives. The other entries keep their labels.
- **After a create:** creating a matter already refreshes every matters query, so the count updates without any extra code.
- **Mock handler:** the mock `GET /api/matters` handler in `mocks/handlers.ts` now honours `status`. This is a behaviour change to a shared mock, but the existing tests that don't pass `status` still pass.
- **Tests:** the new `App.test.tsx` has three tests:
  - plain label while loading, then `Matters (12)`, with `Clients` unchanged;
  - `Matters (0)`, and the request carries `status=open`;
  - the count goes up by one after a matter is created.

I didn't touch the API or the contracts.
