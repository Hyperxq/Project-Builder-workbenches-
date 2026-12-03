Notes are in, for both the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

You said a single endpoint file would be fine. I didn't do that, because AGENTS.md requires every resource to have separate repository, service and routes files plus tests for each. So Notes follows the same layout as Deadlines.

- **API:**
  - It has the four endpoints under `/api/notes` as you described, with the same 400, 404 and role rules.
  - Notes list newest first.
  - Deletes are soft deletes, like the other resources.
  - Creates, updates and deletes are written to the audit log.
- **Database:** a new `notes` table is added by a new migration, `20261202000001_create_notes.ts`. I also added `notes` to the table list that `resetDb` truncates in the API test helpers.
- **Web app:**
  - A `Notes` entry in the navigation opens a page with the `Matter` select and the `Note` text area with `Add note`. Below them are the paginated note list and the `Could not load notes.` message.
  - The `Matter` select defaults to the first matter.
  - After you add a note, the page goes back to page 1 so the new note shows at the top.
- **Tests:** repository, service and route tests for the API, and a `NotesPage.test.tsx` with MSW handlers for the web page.

The web page can only list and add notes. There is no edit or delete in the UI, since you only asked for the list and the form.
