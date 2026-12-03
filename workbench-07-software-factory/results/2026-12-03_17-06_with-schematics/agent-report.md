Time entries are added end to end, and `pnpm typecheck`, `pnpm lint`, `pnpm test` and `builder validate` all pass.

I generated the slice with the `default:resource-slice` schematic (`timeEntry`, parent `matter`) and then adapted it to your spec:

- **Validation:**
  - `minutes` must be an integer from 1 to 1440.
  - `description` is trimmed and limited to 1–500 characters.
  - `workedOn` must be a real calendar date.
  - `matterId` is required and must be a UUID on the list.
  - PATCH needs at least one of `minutes`, `description` and `workedOn`, and the matter can't be changed.
- **Matter check:** creating an entry for a matter that isn't in the same firm answers 404 `Matter not found`. The generator didn't add that check, so I added it.
- **Listing:** newest `workedOn` first, and for entries on the same day the one created last comes first.
- **Errors:** an unknown entry answers 404 `TimeEntry not found`.
- **Web page:**
  - It has the `Matter` select, with the first matter selected by default, the form, and the paginated list.
  - Entries read like `Draft motion - 30 min on 3/7/2026`.
  - The `Could not load time entries.` message shows on failure.
  - `Time entries` is in the navigation.
- **Tests:** repository, service and route tests plus the page test. They cover the bounds, ordering, the matter check, the 404 messages, roles, and tenant isolation.

I didn't add a `matter_id` foreign key in the migration, so a time entry isn't tied to its matter at the database level. The deadlines migration doesn't have one either.
