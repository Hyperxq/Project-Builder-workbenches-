Time entries now work end to end: there's an API under `/api/time-entries` and a `Time entries` page in the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass (164 API tests, 19 web tests), and `builder validate` reports no findings.

**How I built it:** I generated the skeleton with the project's `resource-slice` schematic (`--name=timeEntry --plural=timeEntries --parent=matter --fields=minutes:integer,description:text,workedOn:date`). Its output did not match your spec, so I rewrote large parts of it by hand, using Deadlines as the model:

- **Validation:** `minutes` must be a whole number from 1 to 1440, so `0`, `1441`, `1.5` and `"30"` are rejected. `description` is trimmed and must be 1 to 500 characters. `workedOn` must be a real calendar date. Updates refuse `matterId` and any other unknown field, and need at least one field.
- **Listing:** without a `matterId`, or with one that isn't a UUID, the answer is 400. Entries come latest `workedOn` first; on the same day, the one created last comes first.
- **Creating:** if the matter isn't a matter of the same firm, the answer is 404 `Matter not found`. An unknown entry gives 404 `TimeEntry not found`.
- **Database:** a new migration creates `time_entries`, with `matter_id` linked to matters and an index for listing a matter's entries by day. Deleting an entry soft-deletes it, and creates, updates and deletes are written to the audit log.
- **Web page:** it follows the Deadlines page, with the `Matter` select, the form, rows like `Draft motion - 30 min on 3/7/2026`, 10 per page with `Previous`/`Next`, and `Could not load time entries.` on failure.
- **Tests:** repository, service and route tests on the API side, plus a page test with its mock API handlers. They cover the cases in your spec: validation, ordering, pagination, roles, firm isolation, a second delete giving 404, and changing the matter being refused.

**Problems with the schematic, for whoever maintains it:** with `parent=matter`, the code it generated does not do what its description says:
- It lets updates change `matterId`.
- It makes `matterId` optional when listing.
- It doesn't check that the matter exists.
- It doesn't link `matter_id` to the matters table.
- The text length limit is hardcoded at 10000.
- Entries are sorted only by creation time.
- The error message reads `Time entry not found`.
- The web page asks you to type in a matter id instead of picking from a select.
- Its tests use a made-up matter id, so they would break once that matter has to exist.

The latest commit (Deadlines) was also written by hand rather than generated, so this is the same kind of resource built by hand at least twice. It may be worth teaching the schematic how to handle a parent resource properly.
