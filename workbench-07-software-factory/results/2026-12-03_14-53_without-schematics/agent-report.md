The web app now shows every date as `YYYY-MM-DD`. A deadline line reads `File reply - due 2026-03-07 - normal priority`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

The new shared `formatDate` in `apps/web/src/lib/format-date.ts` zero-pads the month and day and doesn't go through `Date`, so no timezone applies. Deadlines, time entries and invoices now use it instead of their own copies. Those were the only places in the web app that display a date, so nothing else needed changing.

The date inputs in the forms and the API are untouched. I updated the expected strings in the deadline, time-entry and invoice page tests to the new format.

The import order in `InvoicesPage.tsx` is a bit untidy, with the new import sitting above the `react` one. Lint passes, but you may want to reorder it.
