Time entries are in, covering the API, the web page and tests. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reported no findings. I didn't run the web app in a browser.

I generated the slice with the `default:resource-slice` schematic (`timeEntry`, parent `matter`). The generated code didn't match your spec in several places, so I changed it by hand:
- **Validation:** `minutes` is an integer from 1 to 1440, and `description` is trimmed and capped at 500 characters.
- **List:** `matterId` is now required (400 if missing or not a UUID). Results are ordered by `workedOn` descending, then newest created first.
- **Create:** a `matterId` that isn't a matter of the same firm answers 404 `Matter not found`.
- **Update:** `matterId` can't be changed. A PATCH that sends only `matterId` answers 400, and one that sends it alongside other fields ignores it.
- **Not found:** the message is now `TimeEntry not found`.
- **Page:** I rewrote it with a `Matter` select that defaults to the first matter. It has the form fields and the `Add time entry` button, and lists entries as `Draft motion - 30 min on 3/7/2026`. The date is formatted from the string, so there's no timezone shift.
- **Tests:** I rewrote the generated service and route tests, because they used a fake matter id that the matter check now rejects. I added tests for validation, ordering, immutability, tenant isolation, the repeat delete and the web page.

The matter select loads at most 100 matters, so a firm with more than that won't see the rest in the dropdown.
