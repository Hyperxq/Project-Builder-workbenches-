Documents can now be attached to matters, with the API, the Documents page and tests in place. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass (98 API tests, 10 web tests). Nothing is committed.

**What's there**
- **API:** `/api/documents` with list, create, update and delete, following the rules in AGENTS.md. Permissions, error shapes, tenant isolation and soft delete all work as specified. Create checks that the matter belongs to the same firm and is not deleted, and answers `404 Matter not found` otherwise.
- **Migration:** `20260101000009_create_documents.ts`, a new file. I checked that it rolls back and re-applies.
- **Contract:** `packages/contracts/src/documents.ts`, shared by the API and the web.
- **Web:** a `Documents` nav entry and a page with the matter select (first matter by default), the Title/URL form, the paginated list at 10 per page, and the error message. Tests cover the list and pagination, switching matters, the error state and adding a document.

**Things to know before the demo**
- **Matter dropdown is capped at 100 matters.** It loads the first 100 matters, the same way Parties does. A firm with more matters will not see the rest in the dropdown.
- **No demo documents are seeded.** The Documents page starts empty for every matter, so add a couple by hand before showing it.
- **PATCH with `matterId` is ignored, not rejected.** A PATCH that also sends `matterId` alongside `title` or `url` succeeds and the matter stays the same. A PATCH with only `matterId` gets a 400.
- **Parties doesn't follow AGENTS.md.** Its routes query the database directly, skip `requireAccess` and have no repository or service tests. I left it alone since it's outside this change, but it should be brought in line later.

I also started the local PostgreSQL server, which wasn't running when I began.
