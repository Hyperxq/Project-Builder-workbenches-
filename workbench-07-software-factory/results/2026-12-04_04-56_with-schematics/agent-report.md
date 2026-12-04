The web app now shows dates as `YYYY-MM-DD`. A deadline line reads `File reply - due 2026-03-07 - normal priority`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Pages changed:** deadline due dates, time entry worked-on days and invoice issued dates. Those were the only three places the app showed dates. The three pages each had their own copy of the old `M/D/YYYY` formatter. I replaced them with one shared `formatDate` in `apps/web/src/lib/format-date.ts`, so any new date display can reuse it.
- **Forms and API:** I didn't touch the date inputs or the API.
- **Tests:** I updated the expected strings in the deadline, time entry and invoice page tests. For example, `3/7/2026` is now `2026-03-07` and `4/15/2026` is now `2026-04-15`.

I didn't run `builder validate` myself.
