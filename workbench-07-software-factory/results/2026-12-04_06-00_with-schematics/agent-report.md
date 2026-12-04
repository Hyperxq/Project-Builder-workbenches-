The web app now shows deadline due dates, time entry worked-on days and invoice issued dates as `YYYY-MM-DD`. A deadline line reads `File reply - due 2026-03-07 - normal priority`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

The three pages each had their own copy of a `formatDate` function that printed `M/D/YYYY`. I replaced them with one shared helper in `apps/web/src/lib/format.ts`, which pads the month and day to two digits.

Those were the only places the app displays a date, so nothing else needed changing. The date inputs in the forms and the API are untouched. In the three page tests, I changed the expected dates to the new format.
