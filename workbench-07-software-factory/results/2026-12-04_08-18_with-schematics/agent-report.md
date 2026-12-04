Notes are in. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I didn't use a single endpoint file. `AGENTS.md` requires the full Matters-shaped slice, and `builder validate` checks it. I generated the slice with the `resource-slice` schematic, using `body:text` and `parent=matter`. Then I edited the generated code to match your spec:

- **Body limit:** `body` is trimmed and limited to 1–5000 characters (the generator allowed 10000).
- **Update:** `PATCH` changes only `body` (the generator also let you change the matter).
- **List:** `matterId` is required and must be a UUID, otherwise 400.
- **Create:** a `matterId` that isn't a matter of the same firm answers 404 `Matter not found`.
- **Web page:** it has the `Matter` select, the `Note` text area and `Add note` button, the list showing only the note text, and the `Previous`/`Next`/`Page n of m` controls. Failures show `Could not load notes.`
- **Tests:**
  - Repository, service and route tests, including role checks, 404s, tenant isolation, and newest-first ordering with pagination.
  - Web page tests with MSW handlers for lists, adding a note and the error case.

The generator also added `GET /api/notes/:id`, which you didn't ask for. I left it in.

I didn't try the page in a browser.
