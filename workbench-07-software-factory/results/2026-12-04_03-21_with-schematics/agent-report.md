The web app now shows deadline due dates, time entry worked-on days and invoice issued dates as `YYYY-MM-DD`. A deadline line reads `File reply - due 2026-03-07 - normal priority`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Change:** there is now one shared `formatDate` in `apps/web/src/lib/format-date.ts`. The deadlines, time entries and invoices pages all use it in place of their three separate `M/D/YYYY` copies.
- **Other dates:** I searched the web app for other places that show a date and found none.
- **Forms and API:** the date inputs in the forms are untouched, and so is the API. The API already returns dates as `YYYY-MM-DD`, so `formatDate` shows them as-is, with no `Date` conversion and no timezone shifts.
- **Tests:** I changed the expected strings in the three page tests (deadlines, time entries, invoices) to the new format.
- **Schematics:** I did not run a Project Builder schematic, because this was a small edit to existing code. Nothing in the `schematics` folder references `formatDate`.
