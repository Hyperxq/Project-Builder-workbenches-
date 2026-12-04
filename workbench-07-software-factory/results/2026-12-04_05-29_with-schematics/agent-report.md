The web app now shows every date as `YYYY-MM-DD`, for example `File reply - due 2026-03-07 - normal priority`. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass.

Deadlines, time entries and invoices each had their own copy of a function that printed dates as `M/D/YYYY`. I replaced the three copies with one shared function in `apps/web/src/lib/format-date.ts`. The date inputs and the API are unchanged.

I found no other place in the web app that displays a date. Matters, clients, contacts, parties, documents and notes don't show any.

I updated the existing page tests that expected the old format (`3/7/2026` and `4/15/2026`) to the new one. I didn't add a separate test for the shared function.
