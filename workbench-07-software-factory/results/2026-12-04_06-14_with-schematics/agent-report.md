Time entries are in. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the `resource-slice` schematic with `matter` as the parent, then changed the generated code to match your spec:

- **Contract and API:**
  - `minutes` is an integer from 1 to 1440 and `description` is 1 to 500 characters after trimming.
  - Listing needs a valid `matterId` and returns the latest `workedOn` first, newest created first on ties.
  - Creating checks the matter belongs to the firm and answers 404 `Matter not found` otherwise. An unknown entry answers 404 `TimeEntry not found`.
  - A PATCH can't change the matter. A `matterId` in the body is ignored, and a body with nothing else in it answers 400.
- **Migration:** a new `time_entries` table in a new migration file, with no existing migration touched.
- **Web:**
  - The `Time entries` page has the `Matter` select, with the first matter selected by default, and the `Minutes`, `Description` and `Worked on` form with its `Add time entry` button.
  - Entries show as `Draft motion - 30 min on 3/7/2026`.
  - Pagination is 10 per page, with the `Could not load time entries.` error text.
  - The matter select loads up to 100 matters.
- **Tests:** repository, service and route tests for the API, and a page test with MSW handlers for the web app.

The first `builder execute` call with space-separated flags failed. It worked once I passed the flags as `--name=value`.
