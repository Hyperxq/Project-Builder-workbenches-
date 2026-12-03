The web app now shows dates as `YYYY-MM-DD`. A deadline line reads `File reply - due 2026-03-07 - normal priority`. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

Deadlines, time entries and invoices each had their own copy of `formatDate`, which printed `M/D/YYYY`. I changed all three to print zero-padded `YYYY-MM-DD`. The other pages (matters, clients, contacts, documents, notes) didn't display any dates. I updated the expected strings in the deadline, time-entry and invoice page tests to the new format.

The date inputs in the forms are untouched, and so is the API.
