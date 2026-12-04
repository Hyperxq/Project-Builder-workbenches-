Time entries are added to the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, and `builder validate` reports no findings.

I generated the base with the `resource-slice` schematic, then changed it by hand to match your spec:

- **Validation:** `minutes` must be an integer from 1 to 1440, and `description` is 1 to 500 characters after trimming. Updates cannot change `matterId`.
- **Listing:** `matterId` is required and must be a UUID, otherwise the answer is 400. Entries come back latest `workedOn` first, and the one created last comes first when two share a day.
- **Matter check:** creating an entry for a matter that isn't in the same firm answers 404 with `Matter not found`. The generated code didn't check this, so I added it.
- **Error message:** an unknown entry answers `TimeEntry not found`. The generated message was `Time entry not found`.
- **Web page:** the page has the heading, the `Matter` select, the `Minutes`, `Description` and `Worked on` fields, and the `Add time entry` button. Entries show as `Draft motion - 30 min on 3/7/2026`, 10 per page with `Previous`, `Next` and `Page n of N`, and `Could not load time entries.` appears on failure.

I added repository, service and route tests plus a page test with MSW handlers. The tests cover the 400 cases for `0`, `1441`, `1.5` and `"30"`, the ordering, the 404s and the role checks.

The migration is `20261204070002_create_time_entries.ts`. I also added the `time_entries` table to `resetDb`.
