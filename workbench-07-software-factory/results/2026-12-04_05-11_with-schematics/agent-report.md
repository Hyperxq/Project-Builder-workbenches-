Deadlines are added to the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the `resource-slice` schematic. Its output didn't match your spec, so I changed these parts:

- **Order and `matterId`:** the list is now ordered by `dueDate`, then creation time, then id. `matterId` is required and must be a UUID, or the answer is 400.
- **Matter check:** creating a deadline answers 404 `Matter not found` if the matter isn't in the same firm.
- **Update:** `PATCH` no longer accepts `matterId`.
- **Migration:** `matter_id` now has a foreign key to `matters.id`.
- **Web page:** I rewrote it to match your wording. It has a `Matter` select that lists up to 100 matters and defaults to the first one. The date field is a real date input. Items show as `<title> - due 3/7/2026`, and the date is formatted from the string, so time zones don't shift it.
- **Tests:** I rewrote the repository, service, route and page tests. They cover role permissions, ordering, validation, the unknown-matter 404, firm isolation, pagination and the load-error message.

The generator also added `GET /api/deadlines/:id`, which you didn't ask for. I left it in, following the Matters shape.

I haven't run the migration against a real database or tried the page in a browser. The API tests do create and migrate their own test database.
