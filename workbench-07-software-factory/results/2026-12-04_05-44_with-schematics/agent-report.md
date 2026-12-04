Time entries are added to the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the repo's `resource-slice` generator, run with the matter as parent. Its output was only a skeleton, so I rewrote most of it, following the Deadlines module.

**API**
- **Table:** `time_entries` has a foreign key to `matters`.
- **Matter check:** creating an entry for a matter that doesn't exist, or belongs to another firm, answers 404 `Matter not found`.
- **Validation:** `minutes` must be an integer from 1 to 1440, and `description` is trimmed to 1–500 characters. `PATCH` rejects `matterId`, so the matter can't change.
- **Not found message:** a missing entry answers `TimeEntry not found`, as you specified. The generator had `Time entry`.
- **List order:** `GET` requires a UUID `matterId` and sorts by `workedOn` descending, then by creation time descending.

**Web**
- **Page:** the `Time entries` page and its nav entry follow your spec.
- **Wording:** entries read like `Draft motion - 30 min on 3/7/2026`, and a failed load shows `Could not load time entries.`
- **Add form:** a failed add shows `Could not add time entry.` I added that message myself; it wasn't in your spec.

**Tests:** I added repository, service, route and page tests, plus the MSW handlers for the page.

There is no edit or delete in the web page, since your spec only asked for adding and listing. Both work through the API.
