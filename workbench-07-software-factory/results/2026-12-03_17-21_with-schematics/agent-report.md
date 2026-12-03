The web app now shows every date as `YYYY-MM-DD`. A deadline line reads `File reply - due 2026-03-07 - normal priority`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate`, which the pipeline runs at the end.

The deadlines, time entries and invoices pages each had their own copy of a date formatter that produced the month/day/year form. I replaced the three copies with one shared `formatDate` in `apps/web/src/lib/format-date.ts`. It zero-pads month and day and doesn't go through `Date`, so timezones can't shift the day.

Those three pages were the only places in the web app that displayed a date. The `createdAt` and `updatedAt` fields exist but aren't shown anywhere.

I changed the expected strings in the three page tests to the new format. The date inputs in the forms and the API are untouched.
