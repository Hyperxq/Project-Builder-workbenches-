Documents are now attached to matters, in the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I generated the base with the `default:resource-slice` schematic (parent `matter`, fields `title` and `url`), then fixed everything it got wrong for your spec:

- **Validation:** `title` is trimmed and limited to 1–200 characters. `url` must be `http` or `https` and at most 2000 characters. `matterId` is required and must be a UUID on the list, otherwise 400.
- **Matter check:** creating a document with a `matterId` that doesn't exist, or belongs to another firm, answers 404 `Matter not found`.
- **Updates:** `matterId` can no longer be sent in a PATCH. The generator allowed it, so it now answers 400.
- **Web page:** the page has the `Matter` select, with the first matter selected by default, and the `Title` and `URL` fields with an `Add document` button. Each document shows as `<title> - <url>`, 10 per page with `Previous`, `Next` and `Page n of N`. A failed load shows `Could not load documents.` and the `Documents` nav entry is in place.
- **Tests:** repository, service, route and page tests cover the new rules, with a `createMatter` helper for the API tests.

- **Matter list cap:** the Matter select loads at most the first 100 matters, which is the API's page-size maximum. A firm with more than 100 matters won't see the rest in the select.
- **Extra endpoint:** the generator also added `GET /api/documents/:id`, which you didn't ask for. I left it in.
- **No database link to matters:** the `matter_id` column has no foreign key. The service checks the matter exists on create, but the database doesn't enforce it.
