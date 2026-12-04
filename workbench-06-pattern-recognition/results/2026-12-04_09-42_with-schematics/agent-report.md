The Help page is live at `/help`, and the sidebar now has a `Help` entry with the `CircleHelp` icon after Overview and Authors. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (25 tests). I didn't run `pnpm test:e2e` and didn't add a Playwright spec for the page; AGENTS.md lists both as part of done.

**How it was built:** the repo has a reviewed schematic for this, `default:static-page`. I previewed its output first, then ran it with `slug=help`, `title=Help`, `icon=CircleHelp` and the paragraph text. It made two changes:
- **New file `src/routes/help.tsx`:** the page, with the `h1` reading "Help" and the paragraph below it.
- **`src/app/shell/app-sidebar.tsx`:** one new line adding the Help entry at the end of the list, plus the icon import.

**Test:** the schematic doesn't write tests, so I wrote `src/app/help-page.test.tsx` by hand. It runs the real app and checks that:
- `/help` shows the heading and the exact paragraph.
- The sidebar's Help link points to `/help`, and clicking it opens the page.

I put the test outside `src/routes/` on purpose: a file there would be picked up as a route.
