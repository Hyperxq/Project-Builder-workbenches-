The web app now shows every date as `YYYY-MM-DD`. A deadline line reads `File reply - due 2026-03-07 - normal priority`. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

The deadlines, time entries and invoices pages each had their own copy of the old `M/D/YYYY` formatter. I replaced the three copies with one shared `formatDate` in `apps/web/src/lib/format-date.ts`. It takes the first 10 characters of the date string, so the API values come through unchanged.

The only dates the app displays are the deadline due dates, the time entry worked-on days and the invoice issued dates. The other pages don't show any.

The date fields in the forms and the API are untouched. I updated the expected text in the three page tests (`3/7/2026` became `2026-03-07`, `4/15/2026` became `2026-04-15` and `2/1/2026` became `2026-02-01`).
