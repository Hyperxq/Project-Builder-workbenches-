Time entries are added to the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the `resource-slice` schematic with `matter` as the parent, then edited its output to match your spec:

- **Validation:** `minutes` must be an integer from 1 to 1440 and `description` is 1 to 500 characters after trimming. `GET` requires `matterId` as a UUID.
- **Ordering:** the list is sorted by latest `workedOn`, then latest created.
- **Matter checks:** creating an entry for a matter that isn't in the same firm answers 404 `Matter not found`. A `PATCH` can't change `matterId`.
- **Not-found message:** unknown entries answer `TimeEntry not found`.
- **Web page:** the page has a `Matter` select (first matter by default), the form, 10 entries per page, and dates shown as month/day/year.
- **Tests:** repository, service, route and page tests cover the cases above.

The generated code also added `GET /api/time-entries/:id`, which you didn't ask for. I left it in, as the Deadlines module has the same endpoint.

The new migration is `20261204110002_create_time_entries.ts`. It doesn't add a foreign key from `matter_id` to matters, so the matter check lives in the service.
