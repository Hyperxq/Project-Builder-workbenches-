Notes are in. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I used the repository's `resource-slice` schematic to generate the base (migration, repository, service, routes, contracts, web page and tests). I then changed it to match your spec, because the generated version differed in several ways:

- **Contract:** `body` is trimmed and limited to 1–5000 characters. `matterId` is now required on the list query. `PATCH` only accepts `body`.
- **Create:** a `matterId` that isn't a matter of the same firm answers 404 with `Matter not found`. The migration also adds a foreign key from notes to matters.
- **Listing:** newest first, filtered by matter.
- **Web page:** the generated page had a free-text "Matter id" field and an unfiltered list. I replaced it with the `Matter` select (first matter selected by default), a `Note` text area, an `Add note` button, a list showing only the text, and `Previous`/`Next` with `Page n of N`. It shows `Could not load notes.` on failure. I modelled it on the Deadlines page.

The generator also added `GET /api/notes/:id`, which you didn't ask for. I left it in because the tests use it.

I added tests at every layer (repository, service, routes and the page). They cover:

- newest-first ordering;
- the 400 cases for a missing matter id and for a whitespace-only or over-long body;
- the 404 for a matter of another firm;
- delete answering 204 and then 404;
- the role limits (viewer reads, member creates and updates, only admin deletes).
