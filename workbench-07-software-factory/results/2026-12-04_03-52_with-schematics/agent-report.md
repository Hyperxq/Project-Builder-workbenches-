The web app now shows deadline due dates, time-entry worked-on days and invoice issued dates as `YYYY-MM-DD`. A deadline line reads `File reply - due 2026-03-07 - normal priority`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Formatting:** the three pages each had their own copy of a `formatDate` function that rewrote the date as `M/D/YYYY`. I replaced them with one shared helper, `apps/web/src/lib/format-date.ts`. It returns the first 10 characters of the API value, which is already `YYYY-MM-DD`.
- **Other dates:** those three pages were the only places in the web app that formatted a date for display. Matters, clients, contacts, documents and notes only use dates in their API data, never on screen.
- **Forms and API:** the date inputs and the API are unchanged.
- **Tests:** the deadline, time-entry and invoice page tests now expect the new format, for example `2026-01-15` instead of `1/15/2026`.

I didn't touch the `resource-slice` schematic. It doesn't generate any date formatting, so new resources won't bring the old format back.
