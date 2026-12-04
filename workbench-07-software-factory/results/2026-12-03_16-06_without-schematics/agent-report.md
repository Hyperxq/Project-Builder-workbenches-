Deadlines are in: the `/api/deadlines` endpoints, a new `Deadlines` page in the web navigation, and tests for both. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

The API follows the Documents resource, with the same module layout, role checks, firm scoping and audit entries. `dueDate` is stored as a Postgres `date` and read back as text, so it never shifts with timezones. A date like `2026-02-30` is also rejected as invalid, not only `2026-13-40`.

I added a new migration, `20260701000001_create_deadlines.ts`, and added `deadlines` to the table reset in the test helpers.

On the web page, dates are formatted by splitting the `YYYY-MM-DD` string, so `2026-03-07` shows as `3/7/2026`.

I added the API tests (repository, service and routes) and the web page test, plus the MSW handlers for deadlines.

One gap: deleting a matter does not delete or hide its deadlines. The API doesn't cascade any matter children today (documents behave the same way), so I left it consistent. You can no longer create a deadline on a deleted matter, because that returns 404 `Matter not found`.
