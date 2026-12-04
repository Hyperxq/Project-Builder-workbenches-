Parties now have an optional `notes` field, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Schema:** a new migration, `20261101000001_add_parties_notes.ts`, adds a nullable `notes` column. Parties that existed before come back with `notes: null`.
- **Shared schema:** `notes` is a string trimmed to 1–2000 characters. In the shared party contract it is in the response and the PATCH input, and PATCH accepts `null` to clear it.
- **Create:** `POST /api/parties` takes an optional `notes` and stores `null` when it is missing. The route file has its own copy of the create schema, so I added `notes` there using the shared rule.
- **Update and list:** `PATCH /api/parties/:id` updates or clears `notes` through the repository. The list and create responses include `notes`.
- **Invalid `notes`:** an empty, spaces-only or over-2000-character `notes` gets a 400 in the usual error format, and nothing is created or changed.
- **Tests:** I added repository, service and route tests, including the 2000-character limit and the "nothing changed after a 400" case.

I made no changes to the web app. Its local `Party` type has no `notes`, which doesn't affect it.

I didn't log `notes` in the existing `party_created` log line.
