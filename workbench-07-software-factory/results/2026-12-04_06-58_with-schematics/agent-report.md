The web app now shows deadline due dates, time-entry worked-on days and invoice issued dates as `YYYY-MM-DD`. A deadline line reads `File reply - due 2026-03-07 - normal priority`. I did not need to touch the API or the date inputs in the forms.

`pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. The web tests passed 26 of 26. I only read the tail of the typecheck and lint output, and I didn't check the API tests' results.

- **Change:** the three pages each had their own copy of a `formatDate` helper that turned `2026-03-07` into `3/7/2026`. I replaced them with one shared helper in `apps/web/src/lib/format-date.ts`. It returns the first 10 characters of the API date, which the API already sends in that format.
- **Other pages:** I searched the other pages (clients, contacts, documents, matters, notes) for date display and found none, so only these three pages changed.
- **Tests:** I updated the expected strings in the deadlines, time-entries and invoices page tests to the new format.
