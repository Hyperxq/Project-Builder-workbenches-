I added the version to the sidebar footer. It shows as `v1.4.0` under the mock indicator and is read from `package.json`, so the number isn't written anywhere in the source. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (7 files, 58 tests). I didn't run the e2e gate, `pnpm test:e2e`.

**Change** (`src/app/shell/app-sidebar.tsx`):
- It imports `version` from `package.json` and adds `<p className="mt-2 text-xs text-muted-foreground">v{version}</p>` below `<MockIndicator />` in the footer. The styling uses the same muted tokens as the rest of the sidebar.
- Only the `version` value is imported, so the app bundle doesn't include the rest of `package.json`. I checked the built bundle: it contains `1.4.0` but not the dependency lists.

**Test** (`src/app/shell/app-sidebar.test.tsx`): it renders the real app at `/` and looks for `v${packageJson.version}`. It checks that the text is inside the sidebar, outside the main nav, and in `vX.Y.Z` form. The test reads `package.json` too, so a version bump won't break it.

**Schematic not used:** there is a `sidebar-footer-text` schematic, but it only inserts a fixed piece of text. It would have put `"v1.4.0"` straight into the source, which is what you asked to avoid, so I wrote the change by hand.
