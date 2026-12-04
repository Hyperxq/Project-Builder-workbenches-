Documents now attach to matters through `/api/documents` (list, create, update, delete), with a `Documents` page in the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings. I didn't run the app against the real API or database, so check it once in the browser before the demo.

I generated the resource with the `resource-slice` schematic, then changed these parts by hand:
- **URL validation:** `url` must be a valid `http` or `https` URL of at most 2000 characters. The generated code allowed any string up to 200.
- **Matter fixed on update:** `PATCH` takes only `title` and `url`, so the matter can't change.
- **List requires a matter:** `matterId` is required on `GET /api/documents` and must be a UUID. Without it the answer is 400.
- **Create checks the matter:** creating a document for a matter that isn't in the same firm answers 404 with `Matter not found`. The database has no foreign key to matters, so this check lives in the service.
- **Page:**
  - The `Matter` select is filled from the first 100 matters, so a firm with more than 100 would not see the rest.
  - The form has `Title`, `URL` and `Add document` fields.
  - The list shows `<title> - <url>` and is paginated 10 per page.
  - A failed load shows `Could not load documents.`

I added API tests (repository, service and routes) for the matter check, the validation, tenant isolation, 404 on a second delete, and admin-only delete. I also added web tests for default selection, pagination, switching matters, adding a document and the error message.
