Documents are attached to matters, with the API and the web page you described. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the repo's `resource-slice` schematic with `matter` as the parent. I then changed the generated code to fit your spec:
- **Validation:** `url` accepts only `http` or `https` and is at most 2000 characters. `title` is trimmed to 1–200 characters. `PATCH` takes only `title` and `url`, so the matter can't change.
- **List and create:** `GET /api/documents` requires a UUID `matterId` and answers 400 otherwise. `POST` answers 404 `Matter not found` for a matter of another firm.
- **Web page:** the `Documents` nav entry, the `Matter` select, the `Title` and `URL` form with `Add document`, and `<title> - <url>` list items with `Previous`/`Next`. It shows `Could not load documents.` on failure. The select loads at most 100 matters (the API maximum), so a firm with more would not see the rest.
- **Tests:** repository, service, route and page tests cover cross-firm isolation, the 404s, newest-first ordering, the role rules, URL validation and pagination.

The schematic also generated `GET /api/documents/:id`, which you didn't ask for. I left it in, and it has the same auth and firm scoping as the other routes.

I didn't run the app in a browser, so the demo flow itself hasn't been clicked through.
