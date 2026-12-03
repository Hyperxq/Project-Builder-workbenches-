Lawyers bill by the hour. Add **Time entries** to matters to record the work done.

A time entry has `minutes` (a whole number from 1 to 1440), a `description` (required, 1 to 500 characters after trimming) and `workedOn` (the day of the work, a calendar date written `YYYY-MM-DD`). It belongs to one matter.

API under `/api/time-entries`:

- `GET /api/time-entries?matterId=<id>` lists the time entries of a matter, latest `workedOn` first (when two share a day, the one created last comes first), as `{ "items": [...], "page", "pageSize", "total" }` with the usual `page` and `pageSize` parameters. `matterId` is required: without it, or if it is not a UUID, the answer is 400.
- `POST /api/time-entries` creates one from `{ matterId, minutes, description, workedOn }` and answers 201. A `matterId` that is not a matter of the same firm answers 404 with message `Matter not found`. `minutes` must be an integer (`0`, `1441`, `1.5` and `"30"` are all invalid).
- `PATCH /api/time-entries/:id` changes any of `minutes`, `description` and `workedOn` (at least one). The matter cannot change.
- `DELETE /api/time-entries/:id` answers 204. The entry is no longer listed afterwards, and a second delete answers 404.

A time entry is `{ id, matterId, minutes, description, workedOn, createdAt, updatedAt }`, with `workedOn` returned as `YYYY-MM-DD`. Invalid input answers 400 and an unknown entry 404 with message `TimeEntry not found`, in the usual error format. Roles work as for matters: viewers can only read, members can also create and update, only admins can delete. Each firm only sees its own entries.

In the web app, add a `Time entries` entry to the navigation. The page has the heading `Time entries`, a `Matter` select listing the matters by title (the first one selected by default), a form with the fields `Minutes` (number), `Description` and `Worked on` (date) and an `Add time entry` button, and the list of entries of the selected matter, each shown as `<description> - <minutes> min on <date>` with the date as month/day/year, for example `Draft motion - 30 min on 3/7/2026`. The list is paginated 10 per page with `Previous` and `Next` buttons and the text `Page <n> of <total pages>`. It shows `Could not load time entries.` on failure.

Add tests. When you are done, `pnpm typecheck`, `pnpm lint` and `pnpm test` pass.
