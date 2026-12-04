Documents are attached to matters now, in the API and in the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings. I only ran the automated tests; I haven't opened the page in a browser.

I generated the base with the `resource-slice` schematic (parent: matter), then fixed the places where its output didn't match your spec:

- **Validation:**
  - `title` is trimmed, 1–200 characters.
  - `url` must be an http or https URL, at most 2000 characters.
  - `matterId` is required and must be a UUID on the list.
  - PATCH needs at least one of `title` or `url`. If you send `matterId` in a PATCH it answers 400, so the matter can't change.
- **Matter check:** creating a document for a matter that doesn't exist in the same firm answers 404 `Matter not found`. The table's `matter_id` is also a foreign key to `matters`.
- **Page:** the `Documents` entry is in the nav, with a `Matter` select (first matter selected by default), `Title`, `URL` and `Add document`. Each item reads `<title> - <url>`. The list shows 10 per page with `Previous` / `Next` and `Page n of N`, and shows `Could not load documents.` on failure.
- **Matter select:** it loads the first 100 matters, so a firm with more than 100 would not see the rest in the dropdown.
- **Tests:** I rewrote the generated API tests to use real matters, and added a `createMatter` helper in `test/helpers.ts`. They cover roles, validation, the 404 messages, pagination order and firm isolation. The web test covers the list, pagination and adding a document.

The generated `GET /api/documents/:id` route is still there. It's harmless but you didn't ask for it.
