Documents is working: you can attach documents to matters through the API and from a new `Documents` page in the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass (85 API tests, 9 web tests), and `builder validate` reports no findings.

**How I built it:** I generated the starting code with the repo's `resource-slice` schematic, which follows the Matters pattern. It doesn't follow Parties, the existing feature for attaching people to matters. Parties breaks most of the rules in AGENTS.md: it runs database queries directly in its routes, has no role checks (so a viewer can delete), hard-deletes rows and writes emails to the logs. I left it alone. Documents has the same feel from the user's side without those problems.

**What I changed from the generated code to match your spec:**
- **Validation:** `url` must be `http` or `https` and at most 2000 characters (the generated code only capped it at 200). Titles are trimmed and limited to 1 to 200 characters.
- **List:** `matterId` is required, and a missing or non-UUID value answers 400. Results are newest first.
- **Create:** the service checks that the matter belongs to the same firm, otherwise it answers 404 `Matter not found`. The table also has a foreign key to matters.
- **Update:** needs at least one of `title`/`url`. A request that sends `matterId` is rejected with 400 rather than silently ignored.
- **Delete:** a soft delete, so the document drops out of the list and a second delete answers 404 `Document not found`. Roles are as you described: viewers read, members create and update, admins delete. Each create, update and delete is written to the audit log, as for matters.
- **Web page:** I replaced the generated "Matter id" text box with the `Matter` select (first matter selected by default) and added the `Title`/`URL` form with `Add document`. Documents are listed as `<title> - <url>`, 10 per page, with `Previous`/`Next`, `Page n of m` and `Could not load documents.` on failure.
- **Tests:** I rewrote the generated tests, which used a made-up matter id and invalid URLs. They now cover roles, firm isolation, validation, newest-first paging, the second-delete 404, and switching matters and adding a document in the page.

**Things to know before the demo:**
- The `Matter` select loads at most 100 matters, the API's page-size limit. Fine for a demo, but it needs a search or paging later.
- There's also a `GET /api/documents/:id` route you didn't ask for; it came with the generated code, as Matters has one too.
- The page has no edit or delete buttons yet, since you only asked for adding. Edit and delete work through the API.

For whoever maintains the schematic: when a resource belongs to a parent, it makes the parent id optional on the list, lets an update move the record to another parent, doesn't check that the parent exists on create, and generates a free-text id field instead of a select on the page. I fixed all of these by hand here.
