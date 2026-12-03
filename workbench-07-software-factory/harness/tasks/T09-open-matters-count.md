In the web app, the `Matters` entry in the navigation should show how many matters are open: `Matters (12)` when there are 12 open matters, `Matters (0)` when there are none. Count only matters with status `open`; take the number from the existing matters list endpoint filtered with `status=open`. While the number loads, the entry shows just `Matters`. It updates after a matter is created. The other navigation entries keep their labels.

Add tests. When you are done, `pnpm typecheck`, `pnpm lint` and `pnpm test` pass.
