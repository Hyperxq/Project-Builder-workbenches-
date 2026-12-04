Notes are added to matters, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. `builder validate` reports no findings.

I generated the base with the repo's `resource-slice` schematic (resource `note`, parent `matter`, one text field `body`), then adapted its output to your spec. That gave the usual module layout (repository, service and routes) and a migration, rather than the single endpoint file you said was fine. I stayed with the standard layout because AGENTS.md says to copy the Matters shape for every new resource.

**API (`/api/notes`)**
- **List:** `GET /api/notes?matterId=…` is newest first and paginated. A missing or non-UUID `matterId` answers 400.
- **Create:** `POST` answers 201. A matter that isn't in the same firm answers 404 `Matter not found`.
- **Body rules:** the `body` is trimmed and must be 1 to 5000 characters.
- **Update and delete:** `PATCH` changes only the `body`. `DELETE` answers 204, then 404 on a second try.
- **Errors and access:** an unknown note answers 404 `Note not found`. Viewers read only, members can also create and update, and admins can also delete. Each firm sees only its own notes.
- **Extra route:** the generated `GET /api/notes/:id` is still there, though you didn't ask for it.

**Web:** there is a `Notes` entry in the navigation. The page has the `Matter` select (first matter selected by default), the `Note` text area with an `Add note` button, and the list showing only each note's text. The list is paginated 10 per page with `Previous`, `Next` and `Page n of N`. It shows `Could not load notes.` on failure.

**Tests:** I rewrote the generated repository, service, route and page tests to cover the cases above.

Creating or updating a note also writes an audit row, as the other resources do.
