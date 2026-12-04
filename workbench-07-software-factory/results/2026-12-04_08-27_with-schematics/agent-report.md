The web app now shows deadline due dates, time-entry worked-on days and invoice issued dates as `YYYY-MM-DD`. A deadline line reads `File reply - due 2026-04-07 - normal priority`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Shared formatter:** the three pages each had their own copy of the old month/day/year formatter. I replaced them with one shared formatter in `apps/web/src/lib/format-date.ts`. It reformats the date string directly, so there is no timezone conversion.
- **Other dates:** I found no other page that displays a date. The other pages don't show any date fields.
- **Forms and API:** the form date inputs and the API are unchanged.
- **Tests:** I updated the expected strings in the deadlines, time-entries and invoices page tests.

I didn't run `builder validate` myself.
