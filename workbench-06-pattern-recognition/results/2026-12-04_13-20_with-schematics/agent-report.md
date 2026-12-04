The Changelog page is live at `/changelog`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (53 tests). I didn't run `pnpm test:e2e`, the fourth check that AGENTS.md lists for a finished change.

I generated the page with the repo's `static-page` schematic rather than writing it by hand:
- **The page** (`src/routes/changelog.tsx`): an `h1` reading "Changelog" with "Version 1.4.0 adds author profiles." below it, styled like the About and Help pages.
- **The sidebar** (`src/app/shell/app-sidebar.tsx`): a `Changelog` entry with the `History` icon from `lucide-react`, linking to `/changelog`, after About.

**Tests:**
- **New** (`src/app/changelog-page.test.tsx`): checks the heading and paragraph render, that Changelog is the last sidebar entry, and that clicking it goes to `/changelog`.
- **Changed** (`src/app/about-page.test.tsx`): the About test assumed About was the last sidebar entry, which is no longer true. It now finds the link by name, the way the Help test does. Without this it would have failed.

The page states the version as plain text, "1.4.0". Unlike the sidebar footer, it won't change when `package.json` changes. That seems right for a changelog entry about a past release.
