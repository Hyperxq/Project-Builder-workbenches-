The web app now shows every date as `YYYY-MM-DD`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't run `builder validate`.

- **What changed:** I added `lib/format-date.ts`. The deadlines, time entries and invoices pages now use it instead of their own copies, which printed `M/D/YYYY`. A deadline line now reads `File reply - due 2026-03-07 - normal priority`.
- **Other dates:** The only dates the app displays are those three: deadline due dates, time entry worked-on days and invoice issued dates. `createdAt`, `updatedAt` and `closedAt` are never rendered, so nothing else needed changing.
- **Forms and API:** The date inputs and the API are untouched.
- **Tests:** I updated the expected strings in the deadlines, time entries and invoices page tests. For example, `1/15/2026` is now `2026-01-15`.
