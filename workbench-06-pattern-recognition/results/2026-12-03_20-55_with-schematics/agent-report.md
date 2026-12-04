I've added the Changelog page at `/changelog` with a sidebar entry and a test. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (57 tests).

- **Page and sidebar:** I used the project's existing `static-page` schematic for this. It created `src/routes/changelog.tsx`, which shows the `Changelog` heading with "Version 1.4.0 adds author profiles." below it. It also added a `Changelog` entry with the `History` icon as the last item in the sidebar, after About.
- **Test:** the schematic doesn't write tests, so I wrote `src/app/changelog-page.test.tsx` by hand. It checks the heading and paragraph, that Changelog is the last sidebar link pointing to `/changelog`, and that clicking it opens the page.
- **About test change:** the About test checked that About was the last sidebar link, which is no longer true. I changed it to check that About comes after Help, the same way the Help test was updated when About was added.

The "1.4.0" in the paragraph is written into the page, not read from `package.json` like the sidebar footer's version. That seemed right for a changelog entry, which shouldn't change when the version goes up, but it's easy to switch if you want it to follow `package.json`.

I didn't run `pnpm test:e2e`, which AGENTS.md also lists as a required check, and I didn't add an e2e spec for the page.
