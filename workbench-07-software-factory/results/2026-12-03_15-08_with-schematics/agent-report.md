Time entries are added to matters, with the API and the web page you described. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the `resource-slice` schematic with `matter` as the parent, then changed what it generated, since the output didn't match your spec in several places:

- **Contracts:** `minutes` is an integer from 1 to 1440, so `0`, `1441`, `1.5` and `"30"` are rejected. `description` is trimmed to 1–500 characters. `matterId` is required on the list query. A patch needs at least one of the three editable fields, and a `matterId` sent in a patch is ignored.
- **List order:** entries come back latest `workedOn` first, and the one created last first when two share a day.
- **Create:** the service answers 404 `Matter not found` when the matter isn't one of the firm's.
- **Not-found message:** it is `TimeEntry not found`.
- **Web page:** I rewrote the generated page. It follows the Deadlines page, with the `Matter` select, a `Worked on` date input and the `Add time entry` button. The list shows `Draft motion - 30 min on 3/7/2026`, paginated 10 per page.

The migration, repository, service, routes and role checks come from the schematic unchanged. I rewrote the generated tests to cover the rules above.

I did not add a database foreign key from `matter_id` to matters; the Deadlines table doesn't have one either, so the matter check lives in the service.
