Dates in the web app now show as `YYYY-MM-DD`. A deadline line reads `File reply - due 2026-03-07 - normal priority`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **What changed:** I added one shared formatter in `apps/web/src/lib/format-date.ts`. The deadlines, invoices and time-entries pages each had their own copy of the old month/day/year formatter, and they now use the shared one instead.
- **Other dates:** A search of the other pages found no further dates being shown.
- **Unchanged:** Date inputs in the forms and the API are untouched.
- **Tests:** I updated the expected strings in the deadlines, invoices and time-entries page tests, for example `due 3/7/2026` is now `due 2026-03-07`.
