The web app now shows every date as `YYYY-MM-DD`. A deadline line reads `File reply - due 2026-03-07 - normal priority`. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reported no findings.

Deadlines, time entries and invoices each had their own copy of the old date formatter. I replaced all three with one shared `formatDate` in `apps/web/src/lib/format-date.ts`, which zero-pads month and day. I found no other place in the web app that displays a date, so nothing else needed changing. Date inputs in the forms and the API are untouched.

I updated the expected strings in the deadline, time entry and invoice page tests to the new format.

I only looked at the web source. If you know of a date display I missed, for example one that comes from a timestamp, tell me where.
