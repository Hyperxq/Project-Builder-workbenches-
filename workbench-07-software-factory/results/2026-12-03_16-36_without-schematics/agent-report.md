Deadlines are in, across the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **API:** `/api/deadlines` has the list, create, update and delete routes you described, with the same validation, errors and permissions. It follows the Documents module. A new migration creates the `deadlines` table, and the router is mounted in `app.ts`.
- **Date handling:** `dueDate` is rejected unless it is a real calendar date, so `2026-02-30` fails along with `2026-13-40`. The column is stored as a date and read back as text, so the day can't shift with the server's timezone.
- **Web:** there is a `Deadlines` entry in the navigation. The page has the `Matter` select, the form, the paginated list with `Previous`/`Next` and `Page <n> of <total pages>`, and `Could not load deadlines.` on failure. Each item reads like `File reply - due 3/7/2026`.
- **Tests:** repository, service and route tests for the API, plus a `DeadlinesPage` test with matching MSW handlers.

I also added `deadlines` to the table list that `resetDb` truncates in the test helpers.

The page only lists and adds deadlines. The update and delete routes exist in the API but have no buttons in the web app, since the request didn't ask for any.
