Time entries are in, covering the API, the web page and the tests. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass (135 API tests, 13 web tests), and `builder validate` reports no findings.

I started from the repo's `resource-slice` schematic (`timeEntry`, parent `matter`) and then fixed what it got wrong for your spec:
- **Validation:** `minutes` is an integer from 1 to 1440, and `description` is trimmed to 1–500 characters. `matterId` is required on the list. PATCH accepts only `minutes`, `description` and `workedOn`, so the matter can't change.
- **Matter check:** creating an entry for a matter that isn't in the same firm answers 404 `Matter not found`.
- **Ordering:** the list is latest `workedOn` first, then latest created first.
- **Not found:** unknown entries answer 404 `TimeEntry not found`.
- **Web page:** it has the `Matter` select (first matter by default), the `Minutes`, `Description` and `Worked on` fields and an `Add time entry` button. Entries show as `Draft motion - 30 min on 3/7/2026`, with `Previous`/`Next`, `Page n of N` and `Could not load time entries.`. It's added to the nav as `Time entries`.

I wrote the repository, service, route and page tests from scratch rather than keeping the generated ones. They cover roles, ordering, pagination, invalid input and cross-firm access.

I did not run the migration or the app against a real database outside the test suite.
