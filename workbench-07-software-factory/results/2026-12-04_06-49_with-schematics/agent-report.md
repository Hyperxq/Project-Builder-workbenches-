Notes now work for matters, in the API and in the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I used the `resource-slice` schematic with `matter` as the parent and `body` as a text field. It generated the migration, the repository, service and route layers, the contracts, the web page and the tests. It follows the same layout as Deadlines, so it is three module files rather than a single endpoint file. The AGENTS.md rules (V1 to V8) require that layout.

I changed these parts of the generated code to match your spec:
- **Body length:** `body` is trimmed and limited to 1–5000 characters.
- **List query:** `matterId` is required and must be a UUID on the list, otherwise 400.
- **Update:** `PATCH` only accepts `body`, so a note cannot be moved to another matter.
- **Create:** a `matterId` that is not a matter of the same firm answers 404 `Matter not found`.
- **Web page:**
  - The `Matter` select lists matters by title and defaults to the first one.
  - The `Note` text area and the `Add note` button replace the generated matter-id field.
  - Each list item shows only the note's text.

The generated code also exposes `GET /api/notes/:id`, which you didn't ask for. I left it in, since Deadlines has the same endpoint. The list is newest first. Viewers can only read, members can also create and update, and only admins can delete.

I rewrote the repository, service, route and page tests to cover the new behaviour. They include the 400 and 404 cases, the role limits, a second delete answering 404, and the `Could not load notes.` message.
