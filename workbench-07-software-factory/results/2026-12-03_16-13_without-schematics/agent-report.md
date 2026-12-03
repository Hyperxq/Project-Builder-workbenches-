Notes are added to matters, with the API under `/api/notes` and a `Notes` page in the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Structure:** you said a single endpoint file was fine, but AGENTS.md requires the split used by the other resources. I followed it: contract, migration, repository, service, routes and tests, and a web feature folder. The shape is copied from Deadlines.
- **API:** the four endpoints behave as you specified, with the 400/404 cases, the error messages and the viewer/member/admin rules. Notes list newest first.
- **Web:** the `Notes` page matches your description: the `Matter` select defaults to the first matter, with the `Note` text area, `Add note` button, 10-per-page list and `Could not load notes.` on failure. It's registered in the navigation.
- **Tests:** API repository, service and routes tests, and a web `NotesPage` test using new MSW handlers. I added `notes` to the `resetDb` truncate list in `test/helpers.ts`.
- **Schema:** the new `notes` table comes from a new migration, `20261001000001_create_notes.ts`. Run `pnpm db:migrate` before using it against a real database. The tests migrate their own database.

The web page can list and add notes, but it has no edit or delete controls. You didn't ask for them, so those two operations are API-only for now.
