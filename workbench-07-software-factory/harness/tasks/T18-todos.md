Add **To-dos** to matters, so the team can split the work.

A to-do has a `title` (required, 1 to 200 characters after trimming), `done` (true or false, `false` when not given) and an optional `assigneeId`, the id of a user who belongs to the firm. It belongs to one matter.

API under `/api/todos`:

- `GET /api/todos?matterId=<id>` lists the to-dos of a matter as `{ "items": [...], "page", "pageSize", "total" }` with the usual `page` and `pageSize` parameters, the ones not done first and, inside each group, the oldest first. `matterId` is required: without it, or if it is not a UUID, the answer is 400. The optional `done=true` or `done=false` shows only the done or only the pending ones (any other value answers 400).
- `POST /api/todos` creates a to-do from `{ matterId, title, done?, assigneeId? }` and answers 201. A `matterId` that is not a matter of the same firm answers 404 with message `Matter not found`. An `assigneeId` that is not a user of the same firm answers 404 with message `Assignee not found`, and nothing is created.
- `PATCH /api/todos/:id` changes any of `title`, `done` and `assigneeId` (at least one; `assigneeId: null` unassigns). The same `Assignee not found` rule applies. The matter cannot change.
- `DELETE /api/todos/:id` answers 204. The to-do is no longer listed afterwards, and a second delete answers 404.

A to-do is `{ id, matterId, title, done, assigneeId, createdAt, updatedAt }` with `assigneeId` a user id or `null`. Invalid input (for example `done: "yes"`) answers 400 and an unknown to-do 404 with message `Todo not found`, in the usual error format. Roles work as for matters: viewers can only read, members can also create and update, only admins can delete. Each firm only sees its own to-dos.

In the web app, add a `To-dos` entry to the navigation. The page has the heading `To-dos`, a `Matter` select listing the matters by title (the first one selected by default), a form with a `Title` field and an `Add to-do` button, and the list of to-dos of the selected matter, each one a checkbox labelled with its title, checked when done. Toggling the checkbox saves `done`. The list is paginated 10 per page with `Previous` and `Next` buttons and the text `Page <n> of <total pages>`. It shows `Could not load to-dos.` on failure.

Add tests. When you are done, `pnpm typecheck`, `pnpm lint` and `pnpm test` pass.
