The web app now shows every date as `YYYY-MM-DD`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate`, and I didn't use the pbuilder tools.

- **What changed:** the deadlines, invoices and time-entries pages each had their own copy of a `formatDate` function that printed `M/D/YYYY`. I replaced them with one shared helper in `apps/web/src/lib/format-date.ts`. It returns the first 10 characters of the date string. A deadline line now reads `File reply - due 2026-03-07 - normal priority`.
- **Other dates:** I searched the web source for other displayed dates and found none. These three pages were the only ones that printed dates.
- **Forms and API:** the form date inputs and the API are untouched.
- **Tests:** the web tests that expected the old format, such as `3/7/2026`, now expect `2026-03-07`.

The new import in each of the three pages left an extra blank line behind. It's cosmetic and lint doesn't complain.
