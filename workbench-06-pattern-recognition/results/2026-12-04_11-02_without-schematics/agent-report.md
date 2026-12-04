The Changelog page is live at `/changelog`, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (59 tests).

**What I added:**
- **The page:** `src/features/changelog/presentation/changelog-page.tsx` shows the `Changelog` heading with "Version 1.4.0 adds author profiles." below it. It's built the same way as the existing About page.
- **The route:** `src/routes/changelog.tsx`. The route list file (`routeTree.gen.ts`) is rebuilt automatically and isn't tracked in git, so it needed no edit.
- **The sidebar:** a `Changelog` entry with the `History` icon, after About.
- **The test:** `changelog-page.test.tsx` checks the heading and paragraph. It also checks that Changelog is the last sidebar link, points to `/changelog`, and opens the page when clicked.

**Another change:** the About page test checked that About was the last sidebar entry, which is no longer true. It now checks that About comes right after Help.

**Two things to know:**
- **Version number:** "1.4.0" is typed into the page as fixed text. Unlike the sidebar footer, it doesn't read from `package.json`. That seemed right, since this line records what 1.4.0 added and shouldn't change when the version goes up. If you'd rather it follow `package.json`, that's a small change.
- **Not run:** I didn't add or run a browser (Playwright) test. The About page didn't have one either, and you only asked for the other three checks.
