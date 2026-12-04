Time entries are in on both the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, and `builder validate` reports no findings.

I generated the slice with the `resource-slice` schematic, then changed the output to match your spec:
- **Validation:** `minutes` must be an integer from 1 to 1440. `description` is trimmed to 1–500 characters. `workedOn` must be a real calendar date.
- **Matter:**
  - `matterId` is required on the list and must be a UUID.
  - On create, a `matterId` that isn't a matter of the same firm answers 404 `Matter not found`.
  - PATCH rejects `matterId` with a 400.
- **Not found:** an unknown entry answers `TimeEntry not found`.
- **Ordering:** latest `workedOn` first, then the most recently created.
- **Web page:**
  - The `Matter` select defaults to the first matter and lists up to 100 matters by title.
  - The form has number and date inputs and an `Add time entry` button.
  - Entries show as `<description> - <minutes> min on <m/d/yyyy>`.

I added repository, service, route and page tests, covering validation, ordering, roles and firm isolation. I also added a `createMatter` helper to `test/helpers.ts`.

The new table has no foreign key from `matter_id` to `matters`, because the generated migration didn't add one. The service checks that the matter exists on create, so the API doesn't allow orphans. A matter that is deleted later would leave its entries in the table.
