Documents can now be attached to matters, through the API and a new `Documents` page. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, including the new tests. I haven't opened the page in a browser, so the page is only covered by the MSW-based web tests.

- **API:** `GET`, `POST`, `PATCH` and `DELETE` under `/api/documents` work as you specified. Roles, the 400, 404 and 204 answers, and per-firm isolation follow your spec and are covered by route tests. Delete is a soft delete, like clients and matters. Create, update and delete are also written to the audit log.
- **Database:** there is a new migration, `20260401000001_create_documents.ts`. The table is added to `resetDb` in the test helpers.
- **Web:**
  - `Documents` is in the nav, with the `Matter` select (first matter selected by default).
  - The form has `Title`, `URL` and `Add document`.
  - The list renders `<title> - <url>`, 10 per page, with `Previous`, `Next` and `Page n of m`.
  - Failures show `Could not load documents.`
- **Pattern:** I followed Clients and Matters, as `AGENTS.md` says, rather than Parties. Parties is the existing way to attach people to a matter, but it breaks several of the repo rules.

- **Matter select cap:** it loads at most 100 matters (the API maximum), so a firm with more would not see the rest in the dropdown.
- **No edit or delete in the UI:** the web page only lists and adds documents. PATCH and DELETE are API-only, since the brief didn't ask for them on the page.
- **Deleted matters:** deleting a matter does not delete its documents. They stay in the database but can no longer be added to that matter, because create requires an existing matter.
