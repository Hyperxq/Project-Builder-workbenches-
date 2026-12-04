Time entries are in, in both the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the `resource-slice` generator with `matter` as the parent. Its output didn't match the spec in several places, so I changed it:

- **Validation:** `minutes` must be an integer from 1 to 1440 and `description` 1 to 500 characters after trimming. `workedOn` is a real calendar date, so `2026-02-30` is rejected.
- **List:** `matterId` is required and must be a UUID, otherwise 400. Entries come back with the latest `workedOn` first and the most recently created first on ties.
- **Create:** a `matterId` that isn't a matter of your firm answers 404 `Matter not found`.
- **Update:** `PATCH` can't change the matter. A body with only `matterId`, or an empty body, is a 400. If `matterId` is sent along with another field, it is silently ignored rather than rejected.
- **Errors:** unknown entries answer 404 `TimeEntry not found`.
- **Web page:** I rebuilt the generated page to your spec, with the `Matter` select, the `Minutes`, `Description` and `Worked on` fields, and the `Add time entry` button. Each row reads like `Draft motion - 30 min on 3/7/2026`, and it has 10 per page with `Previous`/`Next`.

The generated tests assumed no matter was needed, so I rewrote the repository, service and route tests. The page test and the MSW handlers were adapted from Deadlines.

The new migration is `20261205000002_create_time_entries.ts`; run `pnpm db:migrate` to create the table.
