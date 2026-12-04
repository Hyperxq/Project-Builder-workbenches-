Time entries are now on matters, through the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **API:** `/api/time-entries` has list, create, patch and delete, following the Deadlines module.
  - **List:** newest `workedOn` first, and for the same day the entry created last comes first.
  - **Validation:** `minutes` must be an integer from 1 to 1440, so `1.5` and `"30"` are rejected with 400.
  - **Matter:** it cannot change on patch. A `matterId` field in a patch body is ignored.
  - **Roles:** viewers read, members create and update, only admins delete.
- **Database:** a new migration, `20260101000013_create_time_entries.ts`, adds the `time_entries` table. I also added it to the tables `resetDb` truncates in `test/helpers.ts`.
- **Web:** a `Time entries` navigation entry and page with the `Matter` select, the three form fields, the `Add time entry` button and the paginated list. Each row reads like `Draft motion - 30 min on 3/7/2026`.
- **Tests:** repository, service and route tests for the API, and a page test for the web app with MSW handlers. The route tests cover roles, validation, ordering and isolation between firms.

I didn't run the web app in a browser. The page is only exercised by its MSW-backed test.
