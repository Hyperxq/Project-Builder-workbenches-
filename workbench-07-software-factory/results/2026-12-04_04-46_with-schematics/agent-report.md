Notes are in and working. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I didn't use a single endpoint file. `AGENTS.md` requires every resource to have a contract, migration, repository, service, routes and tests, and the validator enforces that. I generated the slice with the `resource-slice` schematic (`name=note`, `plural=notes`, `fields=body:text`, `parent=matter`) and then adjusted it to your spec:

- **Body length:** the body is trimmed and limited to 1–5000 characters. The generated default was 10000.
- **List filter:** `matterId` is required on `GET /api/notes` and must be a UUID, otherwise the answer is 400.
- **PATCH:** it only changes `body`. The generated version also allowed changing `matterId`.
- **Create:** `POST` answers 404 `Matter not found` when the matter isn't one of the firm's.
- **Roles and ordering:** viewers read, members create and update, and admins delete. The list is newest first.
- **Web page:**
  - It has a `Matter` select, with the first matter selected by default.
  - It has a `Note` text area and an `Add note` button.
  - The list shows only each note's text.
  - Pagination is 10 per page, with `Previous`, `Next` and `Page n of m`.
  - It shows `Could not load notes.` on failure.
  - The `Notes` entry is in the navigation.
- **Tests:** I rewrote the generated repository, service, route and page tests to cover the cases above. They include the wrong-firm matter, a body of only spaces, a second delete and the roles.

Two things you might not expect. There is no database foreign key from `notes.matter_id` to matters; the existing time entries table doesn't have one either, and the service checks the matter instead. I also kept a `GET /api/notes/:id` route that the generator added, which you didn't ask for.
