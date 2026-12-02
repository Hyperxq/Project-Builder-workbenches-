Authors now have an optional **Website** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (24 tests). I also ran `pnpm test:e2e`, and all 7 pass.

**What changed:**
- **Validation** (`domain/author.ts`): `website` is optional, but when set it must be an `http`/`https` URL with a real domain name. Otherwise the error is `Must be a valid URL`. So `example.com`, `ftp://…`, `javascript:…` and `http://localhost` are all rejected.
- **Form**: a `Website (optional)` input sits after Country on both create and edit. Spaces around the value are trimmed, and an empty input saves the author without a website.
- **Mock API**: it stores the website on create and on update, trimmed, with an empty value stored as not set. It checks the URL with the same rule as the form and returns 400 if it's invalid.
- **Detail page**: a `Website` row shows the value, or `—` when it isn't set. It's plain text, not a clickable link.
- **Seed data**: Haruki Murakami (id 5) now has a website, so the detail page has one to show.

**Clearing a website on edit:** when you empty the input, the form drops the field from the update request entirely. The mock reads a missing field as "leave unchanged", so the old website would stay. To fix that, the edit page sends an empty string when the website is cleared, and the mock stores that as not set. **Country has the same problem and I didn't fix it:** clearing Country on the edit form currently keeps the old value. Tell me if you want the same fix there.

**Tests added:**
- **Mock API:** saving trimmed and empty values on create, 400 for invalid URLs on create and update, setting and clearing on update, and leaving the website alone when an update doesn't include it.
- **UI:** the optional label and invalid-URL message, creating with and without a website (checked on the detail page), the detail page showing a stored website, and editing then clearing one.
- **E2E:** the edit test now also sets a website.
