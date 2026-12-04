I've added the Changelog page at `/changelog`, with an `h1` reading "Changelog" and the paragraph "Version 1.4.0 adds author profiles." The sidebar now has a `Changelog` entry with the `History` icon as its last item. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (53 tests).

**How:** I built it with the repo's `default:static-page` generator, which covered both the page and the sidebar entry. It created `src/routes/changelog.tsx`, which follows the same pattern as the About and Help pages, and added one line to `src/app/shell/app-sidebar.tsx`.

**Tests:**
- **New:** `src/features/changelog/presentation/changelog-page.test.tsx` checks the heading and paragraph. It also checks that Changelog is the last sidebar link, points to `/changelog`, and opens the page when clicked.
- **Changed:** the About test used to check that About was the *last* sidebar entry, which is no longer true. It now finds the link by name instead, the same change that was made to the Help test when About was added.

**Decision for you:** "1.4.0" is written into the page text. That's on purpose: a changelog entry describes a past release, so it shouldn't change when `package.json` is bumped. The sidebar footer works the other way and does read the current version from `package.json`. If you want the page tied to the current version, say so.

I didn't run `pnpm test:e2e` or add an end-to-end test, since you only asked for the three checks above. `AGENTS.md` lists the e2e suite as one of the four required checks, though, so that's still to do.
