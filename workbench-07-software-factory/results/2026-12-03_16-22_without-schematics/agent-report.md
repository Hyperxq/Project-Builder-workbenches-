The web app now shows every date as `YYYY-MM-DD`. A deadline line reads `File reply - due 2026-03-07 - normal priority`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

Three pages displayed dates, and each had its own copy of a formatter that produced `M/D/YYYY`:
- **Deadlines:** the due dates.
- **Time entries:** the worked-on days.
- **Invoices:** the issued dates.

I replaced those copies with one shared helper in `apps/web/src/lib/format-date.ts`. It returns the first 10 characters of the string, which is `YYYY-MM-DD` for the API's date values.

I searched the other pages and found no other displayed dates, so nothing else needed changing.

The date inputs in the forms and the API are untouched. I updated the tests that expected the old format, in the deadlines, time entries and invoices page tests.
