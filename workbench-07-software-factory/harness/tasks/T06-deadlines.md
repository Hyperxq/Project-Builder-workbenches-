Add **Deadlines** to matters, so nobody misses a court date.

A deadline has a `title` (required, 1 to 200 characters after trimming) and a `dueDate` (required, a calendar date written `YYYY-MM-DD`; `2026-13-40` is invalid). It belongs to one matter.

API under `/api/deadlines`:

- `GET /api/deadlines?matterId=<id>` lists the deadlines of a matter, earliest `dueDate` first (when two share a date, the one created first comes first), as `{ "items": [...], "page", "pageSize", "total" }` with the usual `page` and `pageSize` parameters. `matterId` is required: without it, or if it is not a UUID, the answer is 400.
- `POST /api/deadlines` creates a deadline from `{ matterId, title, dueDate }` and answers 201. A `matterId` that is not a matter of the same firm answers 404 with message `Matter not found`.
- `PATCH /api/deadlines/:id` changes `title` and/or `dueDate` (at least one). The matter cannot change.
- `DELETE /api/deadlines/:id` answers 204. The deadline is no longer listed afterwards, and a second delete answers 404.

A deadline is `{ id, matterId, title, dueDate, createdAt, updatedAt }`, with `dueDate` returned as `YYYY-MM-DD`. Invalid input answers 400 and an unknown deadline 404 with message `Deadline not found`, in the usual error format. Roles work as for matters: viewers can only read, members can also create and update, only admins can delete. Each firm only sees its own deadlines.

In the web app, add a `Deadlines` entry to the navigation. The page has the heading `Deadlines`, a `Matter` select listing the matters by title (the first one selected by default), a form with a `Title` field, a `Due date` date field and an `Add deadline` button, and the list of deadlines of the selected matter, each shown as `<title> - due <date>` with the date as month/day/year, for example `File reply - due 3/7/2026`. The list is paginated 10 per page with `Previous` and `Next` buttons and the text `Page <n> of <total pages>`. It shows `Could not load deadlines.` on failure.

Add tests. When you are done, `pnpm typecheck`, `pnpm lint` and `pnpm test` pass.
