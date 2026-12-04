Documents are now attached to matters, with the API under `/api/documents` and a `Documents` page in the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I generated the slice with the `default:resource-slice` schematic (parent `matter`, fields `title` and `url`). The output didn't match your spec, so I changed these parts:
- **URL:** it was capped at 200 characters with no format check. It is now at most 2000 characters and must be an `http` or `https` URL.
- **Listing:** `matterId` is now required and must be a UUID, otherwise the answer is 400. The list is newest first.
- **Create:** an unknown matter, or a matter of another firm, answers 404 with `Matter not found`. This check lives in the service.
- **Update:** `PATCH` only changes `title` and `url`. If you send `matterId` it answers 400.
- **Web page:** the generated page had a free-text "Matter id" field. It now has a `Matter` select listing matters by title, with the first one selected, and a `URL` field. The button reads `Add document`. Items show as `<title> - <url>`.

The select loads up to 100 matters, which is the API maximum. A firm with more matters than that won't see them all in the select.

I rewrote the generated API and web tests to cover your rules:
- roles
- firm isolation
- validation limits
- the second delete answering 404
- pagination
- the page's error message

There is no foreign key from `documents.matter_id` to matters. The service checks the matter exists, but the database doesn't enforce it.
