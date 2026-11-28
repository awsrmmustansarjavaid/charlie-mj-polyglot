# Build status and release honesty

**Version 0.3.0 — pre-release.** Not the finished v1.0.0 product.

## Verified here (build environment, not Windows)

- `pnpm typecheck` and `pnpm lint` pass with no errors or warnings.
- `pnpm test`: 40 tests pass (exporters and DOCX RTL structure, CSV injection guard, page extractor in jsdom, settings schema, mobile app view with mocked preload API, Settings page persistence, no-sample-data guarantee).
- `electron-vite build` produces main (CJS), preload (CJS) and renderer bundles; the logo path resolves under `file://`.

## Present

- Mobile app view for Instagram, TikTok, Facebook and YouTube: official mobile site, device profile (iPhone/Pixel/Desktop), phone frame, bottom tab bar, login status, Log in, Sign out.
- Settings page (7 sections) persisted in SQLite and applied by the main process.
- User-triggered capture with honest collected-vs-reported comment counts; screenshots; per-item and bulk copy; local library.
- Export: TXT, MD, DOCX, PDF, CSV, JSON, HTML with defaults from Settings.
- Permissions denied by default; configurable per Settings. Sign-in redirects (for example YouTube to Google) allowed.

## NOT verified / not implemented

- **Never run inside Electron or on Windows.** Phone frame layout, view bounds, device emulation, native dialogs and `printToPDF` output are untested. Follow the checklist below.
- **Not tested against live Instagram/TikTok.** Mobile-site behaviour, "open in app" prompts, bot checks, tab-bar URLs and capture selectors may need changes.
- Instagram/TikTok have no official personal-feed API, so a re-implemented native feed is not possible; the app view uses the official site by design.
- No OCR engine, translation providers, Charlie MJ Language migration, backups restore, Smart Clipboard history, portable data-path resolver, or installer testing. Language & AI settings are stored but not yet consumed.
- PDF fonts use system fonts; bundled Noto Naskh/Nastaliq still to do.

## Manual verification checklist (Windows)

1. `pnpm install`, `pnpm dev`. Logo shows in the sidebar.
2. Social Workspace opens the Instagram app view in a phone frame; the page is the mobile layout and the tab bar sits under it.
3. Log in (including 2FA), confirm the chip changes to Signed in; restart the app and confirm you stay signed in.
4. Use the tab bar on Instagram and TikTok; switch device profile; resize the window and confirm the view stays inside the frame.
5. Open a post, load comments, press Capture; check counts in the Comments tab; copy and export in each format with Urdu/Arabic text.
6. Settings: change each section, restart, confirm persistence; try Sign out, Back up, Delete library.
7. Record results per platform and adjust `packages/settings/src/index.ts` (tab URLs) and `packages/content-extractor/src/page-extractor.ts` (selectors).
