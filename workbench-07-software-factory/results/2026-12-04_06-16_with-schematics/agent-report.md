The `Matters` navigation entry now shows the open count, for example `Matters (12)` or `Matters (0)`. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reported no findings. I ran it in dry-run mode, so nothing was written by it.

- **Count source:** it comes from the existing matters list endpoint, called with `status=open` and a page size of 1. The label reads the `total` from that response.
- **Loading state:** while the number loads, the label is just `Matters`.
- **After create:** the count lives under the existing `matters` query key, so creating a matter invalidates it. The label then moves from `Matters (12)` to `Matters (13)`.
- **Other entries:** their labels are unchanged.

The label logic is in `App.tsx`. I added the fetch in `features/matters/api.ts` and a `useOpenMattersCount` hook in `queries.ts`. I also changed the mock matters handler in `mocks/handlers.ts` to honour `status`, which it ignored before.

The new `App.test.tsx` covers four things:
- the plain label while loading;
- `Matters (12)` once loaded, with a check that the request used `status=open`;
- `Matters (13)` after creating a matter;
- `Matters (0)`.
