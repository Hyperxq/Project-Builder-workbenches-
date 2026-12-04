Documents are attached to matters and working end to end, with the API, the web page and tests in place. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings. I haven't run the app or clicked through the page in a browser.

I scaffolded it with the `resource-slice` schematic, then changed the generated code to match your spec.

- **Validation:**
  - `title` is trimmed and must be 1 to 200 characters.
  - `url` must be `http` or `https` and at most 2000 characters.
  - `matterId` is required on the list and must be a UUID, otherwise the answer is 400.
  - `PATCH` accepts only `title` and `url`, so the matter can't change. If you send `matterId` it is ignored rather than rejected.
- **Matter check:** `POST` answers 404 `Matter not found` when the matter doesn't exist or belongs to another firm.
- **Web page:** it follows your spec, with a `Documents` navigation entry and the `Matter` select. The select asks for up to 100 matters, so a firm with more than 100 would only see the first 100.
- **Tests:** repository, service, route and page tests, covering the cases above plus the viewer, member and admin permissions and the tenant isolation.

The generated code also gave me `GET /api/documents/:id`, which you didn't ask for, and I left it in. The page has no edit or delete controls, since you didn't ask for any. Update and delete are API-only for now.
