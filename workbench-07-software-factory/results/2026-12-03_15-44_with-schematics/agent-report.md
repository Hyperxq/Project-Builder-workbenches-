Notes are in, on the API and in the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the `resource-slice` schematic with the `matter` parent and a `body` text field. It generated the migration, repository, service, routes, contracts, web feature, MSW handlers and tests. It wasn't enough on its own, so I changed these things by hand:

- **Body length:** the body is capped at 5000 characters after trimming, where the generated default was 10000.
- **List filter:** `matterId` is required on the list endpoint. Without it, or with a value that isn't a UUID, the answer is 400.
- **Create check:** creating a note checks that the matter belongs to the same firm. Otherwise it answers 404 with `Matter not found`.
- **Update:** `PATCH` only accepts `body`. The generated version also let you move a note to another matter, so I removed that.
- **Web page:** it has the `Matter` select, with the first matter selected by default. The form has a `Note` text area and an `Add note` button. Each list item shows only the note text.
- **Tests:** I adapted the Documents tests instead of keeping the generated ones. They cover the 404 messages, tenant isolation, newest-first ordering, the 5000-character limit and the 400 cases.

I didn't open the 1–5000 character edges beyond that. Deleting a note is a soft delete, like the other resources. The generator also gave the API a `GET /api/notes/:id` endpoint, which you didn't ask for. I left it in.
