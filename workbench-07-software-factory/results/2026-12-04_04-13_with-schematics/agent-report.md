Invoices are in for both the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I wrote it by hand following the time-entries module rather than running the `resource-slice` generator. That generator requires a string field and has no enum type, and invoices have neither a required string nor a plain field for `status`.

- **API:** `/api/invoices` has list, create, patch and delete, plus `GET /api/invoices/:id` as the other modules have. Roles, error messages and ordering follow your spec. Create and update write audit rows.
- **Database:** the new migration is `20261204080000_create_invoices.ts`. The `invoices` table is also added to `resetDb` in `apps/api/src/test/helpers.ts`.
- **Web:** the `Invoices` nav entry and page follow your spec. The amount is converted to cents with `Math.round(Number(amount) * 100)`. I also added MSW handlers for the invoices endpoints.
- **Tests:** there are repository, service and route tests for the API, and `InvoicesPage.test.tsx` for the page.

The page only lists and adds invoices. There is no edit or delete in the UI, since you only asked for the list and the form. Those two actions exist in the API only.
