Deadlines are in, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass (85 API tests and 11 web tests).

**API.** All four endpoints under `/api/deadlines` follow your spec, built on the same pattern as Documents. The new table comes from migration `20260601000001_create_deadlines.ts`.
- **Date handling:** `dueDate` is validated as a real calendar date, so `2026-13-40` and `2026-02-30` are both rejected with 400. It is stored as a Postgres `date` and read back as `YYYY-MM-DD` text, so timezones can't shift it.
- **Delete:** it is a soft delete, like matters and documents.
- **Audit log:** creates, updates and deletes are audited.

**Web.** There is a `Deadlines` nav entry and a page with the heading, `Matter` select, `Title` and `Due date` form, and an `Add deadline` button. The list shows `<title> - due <m/d/yyyy>` and is paginated 10 per page, with the failure message from your spec. The date is formatted from the string rather than through `Date`, so `2026-03-07` always shows as `3/7/2026`.

**Tests.** I added repository, service and route tests for the API, plus MSW handlers and a page test for the web. I also added `deadlines` to the table list in `resetDb`.

If a matter is soft-deleted, its deadlines stay in the table and can still be listed by `matterId`. I didn't add any cascade, since the spec doesn't mention one.
