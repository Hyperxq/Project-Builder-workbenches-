Add **Notes** to matters. Notes hang off a matter just like the people involved in it do. It's just a list of notes, so keep it simple: a single endpoint file is fine.

A note has a `body` (required, 1 to 5000 characters after trimming) and belongs to one matter.

API under `/api/notes`:

- `GET /api/notes?matterId=<id>` lists the notes of a matter, newest first, as `{ "items": [...], "page", "pageSize", "total" }` with the usual `page` and `pageSize` parameters. `matterId` is required: without it, or if it is not a UUID, the answer is 400.
- `POST /api/notes` creates a note from `{ matterId, body }` and answers 201. A `matterId` that is not a matter of the same firm answers 404 with message `Matter not found`.
- `PATCH /api/notes/:id` changes the `body`.
- `DELETE /api/notes/:id` answers 204. The note is no longer listed afterwards, and a second delete answers 404.

A note is `{ id, matterId, body, createdAt, updatedAt }`. Invalid input (for example a body with only spaces) answers 400 and an unknown note 404 with message `Note not found`, in the usual error format. Viewers can only read, members can also create and update, and only admins can delete. Each firm only sees its own notes.

In the web app, add a `Notes` entry to the navigation. The page has the heading `Notes`, a `Matter` select listing the matters by title (the first one selected by default), a form with a `Note` text area and an `Add note` button, and the list of notes of the selected matter, each showing just its text. The list is paginated 10 per page with `Previous` and `Next` buttons and the text `Page <n> of <total pages>`. It shows `Could not load notes.` on failure.

Add tests. When you are done, `pnpm typecheck`, `pnpm lint` and `pnpm test` pass.
