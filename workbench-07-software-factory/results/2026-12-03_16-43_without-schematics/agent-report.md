Notes are in for matters, in the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, and the new API and web tests are included in that run.

You said a single endpoint file would do. I used the full layered structure instead, because `AGENTS.md` requires it for every new resource. That means a contract, a migration, and a repository, service and routes with tests for each. I modelled it on Deadlines, the closest matter-attached resource.

- **API:** `/api/notes` has the four endpoints you described. Roles and the 400 and 404 messages follow your spec. Notes are soft-deleted, so a second delete answers 404. Each create, update and delete writes an audit row.
- **Web:** There is a `Notes` entry in the navigation and a `NotesPage` built to your layout. I added MSW handlers in `mocks/handlers.ts` for the page tests.
- **Ordering:** Notes are listed newest first. Notes created at the same instant fall back to ordering by id, which is random, so their relative order isn't meaningful.
- **Not added:** The web page can list and add notes, but has no edit or delete controls. You didn't ask for them.

The migration is `20260101000015_create_notes.ts`, and I added `notes` to the tables `resetDb` truncates.
