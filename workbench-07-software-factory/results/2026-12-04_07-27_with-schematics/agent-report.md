The web app now shows deadline due dates, time-entry worked-on days and invoice issued dates as `YYYY-MM-DD`. A deadline line reads `File reply - due 2026-03-07 - normal priority`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, and I didn't run `builder validate`.

- **Formatting:** The three pages each had their own copy of a function that printed `month/day/year`. I replaced them with one shared `formatDate` in `apps/web/src/lib/format-date.ts`. It returns the first 10 characters of the API value, so it does no timezone conversion.
- **Other dates:** I searched the web app for other displayed dates and found none. `createdAt`, `updatedAt` and `closedAt` exist in the API data, but no page shows them.
- **Forms and API:** The date inputs and the API are unchanged.
- **Tests:** I updated the expected strings in the deadlines, invoices and time-entries page tests, for example `3/7/2026` is now `2026-03-07`.
