Invoices are in, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. `builder validate` reports no findings.

**Generator not used.** I didn't run the `resource-slice` schematic. It requires at least one required string or text field, and an invoice has none. I copied the Deadlines slice by hand and adapted it. It follows the same conventions (V1–V8): contracts in `packages/contracts`, a new append-only migration, a scoped repository, a service that writes audit rows, routes, and the web feature.

**API (`/api/invoices`)**
- **Endpoints:** list, create, patch and delete are implemented as you specified. `GET /api/invoices/:id` also exists, as it does for Deadlines.
- **Ordering:** the list is ordered by `issuedOn` descending, then by creation time descending for ties.
- **Soft delete:** deleting an invoice marks it deleted rather than removing the row. A second delete answers 404.
- **Migration:** `20261206000000_create_invoices.ts`.
- **Client check:** the client must belong to the same firm, otherwise the answer is 404 `Client not found`.
- **Test helper:** I added a `createClient` helper in `test/helpers.ts` and added `invoices` to the `resetDb` truncate.

**Web**
- **Page:** the `Invoices` page and nav entry are added, with the form, list and pagination you described.
- **Amount:** the `Amount` field is converted to cents with `Math.round(Number(amount) * 100)`.

**Tests**
- **API:** repository, service and route tests cover the endpoints and validation rules, the roles, and isolation between firms.
- **Web:** `InvoicesPage.test.tsx` covers pagination, switching client, adding an invoice (checks the 125050 cents payload) and the load error. I added MSW handlers for it.
