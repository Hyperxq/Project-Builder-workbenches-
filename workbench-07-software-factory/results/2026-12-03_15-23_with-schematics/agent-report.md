The web app now shows every date as `YYYY-MM-DD`. A deadline line reads `File reply - due 2026-03-07 - normal priority`. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass.

- **Formatting:** the deadlines, time entries and invoices pages each had their own copy of the old `M/D/YYYY` formatter. I replaced them with one shared formatter in `apps/web/src/lib/formatDate.ts`. It pads the month and day to two digits.
- **Other dates:** those three pages are the only places the app displays a date. The other pages, including Parties, show none.
- **Unchanged:** the date inputs in the forms and the API.
- **Tests:** I updated the expected strings in the deadlines, time entries and invoices page tests, for example `3/7/2026` is now `2026-03-07`.

I didn't use a Project Builder schematic, since this was a small edit to existing code.
