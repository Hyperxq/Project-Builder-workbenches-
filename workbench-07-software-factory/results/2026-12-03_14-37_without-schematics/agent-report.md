Time entries are now available on matters, through the API under `/api/time-entries` and as a new "Time entries" page in the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

I copied the Deadlines module and changed it to fit, since that is the closest existing resource. The new tests cover the repository, service, routes and the web page, following the same pattern as the Deadlines tests.

- **Contract:** `packages/contracts/src/time-entries.ts`, exported from `index.ts`.
- **Database:** a new `time_entries` table, added in a new migration (`20260701000001_create_time_entries.ts`). `resetDb` in the test helpers now truncates it.
- **API:** `GET` lists a matter's entries latest `workedOn` first, then latest created. `POST`, `PATCH` and `DELETE` behave as specified, and an unknown entry answers 404 with `TimeEntry not found`.
- **Web:** `features/time-entries/` has the page, API calls and query hooks. I added the MSW handlers and the nav entry in `App.tsx`.

The audit log records time-entry actions under the entity name `time_entry`, not `TimeEntry`.

A `PATCH` that contains only `matterId` answers 400 instead of changing the matter. If `matterId` is sent together with another field, it is ignored and the other field is applied.
