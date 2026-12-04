Time entries are in place across the contract, API and web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass (213 API tests, 28 web tests), and `builder validate` reports no findings. Nothing is committed.

I wrote the module by hand, following the Matters and Deadlines pattern in AGENTS.md, rather than using the `resource-slice` schematic. The schematic can't express the minutes range, the description length rule, or the custom page layout, so I'd have had to rewrite most of its output.

**What was added**
- **Contract** (`packages/contracts/src/time-entries.ts`): minutes as an integer from 1 to 1440, a trimmed description of 1 to 500 characters, and `workedOn` as an ISO date. Strings such as `"30"` and fractions are rejected, and the update requires at least one field. `matterId` is not part of the update, so it is stripped if sent.
- **Migration** (`20261203190000_create_time_entries.ts`): a new table with a database check that minutes stay within 1 to 1440, as a second line of defence.
- **API** (`/api/time-entries`): repository, service and routes, mounted in `app.ts`. Listing orders by day (latest first), then creation time (latest first). Roles, tenant scoping, soft delete and audit rows follow the deadlines module.
- **Web**: a `Time entries` nav entry and a page with the matter select, the form, the paginated list (10 per page) and the error text. MSW handlers are added for the page tests.
- **Tests**: repository, service and route tests for the API, plus a page test for the web app.

**Decisions to check**
- The `resetDb` truncate list now includes `time_entries`.
- The Minutes input has no browser-side `min`/`max`, so out-of-range values reach the server and come back as "Could not add time entry." I left the server as the single source of validation.
- The page's Matter select loads the first 100 matters, the same limit the Deadlines page uses. Firms with more than 100 matters would not see the rest there.
