Authors now have an optional **Website** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (23 tests). I didn't run the Playwright e2e suite and didn't add a website case to it.

**What changed**
- **Rule:** the author schema in `domain/author.ts` accepts `website` only if it's a valid URL. It must start with `http` or `https`, since it's a website, so something like `ftp://…` is rejected. The error message is `Must be a valid URL`.
- **Forms:** create and edit both have a `Website (optional)` input after Country. Spaces around the value are trimmed and an empty input counts as no website, so it isn't checked. Errors show under the input.
- **Mock API:** create and update trim the value and store an empty one as not set. They also reject an invalid website with a 400, the same as other bad input.
- **Detail page:** shows `Website`, or `—` when there isn't one.

**One extra change you didn't ask for:** emptying a field on the edit form leaves it out of the request, and the mock's update then keeps the old value. So clearing a saved website would have silently done nothing. To fix that, the edit page sends an empty string when Website is blank, which the mock stores as not set. Country has the same problem today (clearing it on edit doesn't remove it); I left it alone because it's outside this change.

**Tests added**
- **Mock API:** a trimmed website is saved and returned; an all-spaces one is stored as not set; invalid URLs are rejected on create and update; on update, the website can be set, stays when not sent, and clears with an empty value.
- **Screens:** an invalid URL shows `Must be a valid URL`; creating an author with a website shows it on the detail page; `—` shows when there's no website; setting and then clearing it through the edit form works.
