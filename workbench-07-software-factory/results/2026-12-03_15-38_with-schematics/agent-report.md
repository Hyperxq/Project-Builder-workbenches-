Time entries are added to the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I generated the slice with the `resource-slice` schematic (parent `matter`) and then edited the output to match your spec. The generated version differed from the spec in these ways, all now fixed:
- **Validation:** `minutes` is an integer from 1 to 1440 and `description` is 1 to 500 characters after trimming. `matterId` is required on the list and can't be changed by PATCH.
- **Matter check:** creating an entry for a matter that isn't in the same firm answers 404 `Matter not found`.
- **Not-found message:** an unknown entry answers 404 `TimeEntry not found`.
- **Ordering:** the list is latest `workedOn` first, then latest created first within a day.
- **Web page:** it has the `Matter` select (first matter by default), the `Minutes`, `Description` and `Worked on` fields, and an `Add time entry` button. Entries show as `Draft motion - 30 min on 3/7/2026`, 10 per page with `Previous`, `Next` and `Page n of m`. It shows `Could not load time entries.` on failure.

The tests are modelled on the Deadlines tests. They cover the repository, service and routes, including the minutes limits, roles, ordering, pagination and firm isolation, plus the web page.

The web side has no edit or delete UI, since you only asked for adding and listing there.
