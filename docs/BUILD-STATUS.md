# Build status and release honesty

**Version 0.2.0 — pre-release.** Not the finished v1.0.0 product.

## Verified in this snapshot (run locally in the build environment)

- `pnpm typecheck` passes; `pnpm lint` has no errors or warnings.
- `pnpm test`: 28 unit and component tests pass (exporters, RTL detection, DOCX XML structure, CSV injection guard, page extractor in jsdom, native-workspace behaviour with a mocked preload API).
- `electron-vite build` produces the main (CJS), preload (CJS) and renderer bundles. The built renderer uses relative asset paths, so the logo resolves under `file://`.

## Present

- Native Social Workspace (Instagram, TikTok, Facebook, YouTube layouts) + optional Official-website mode with isolated sessions.
- Renderer-measured website bounds (fixes the overlap seen in v0.1.0), approved-host navigation allowing sign-in redirects.
- User-triggered structured capture (caption, creator, hashtags, visible comments with collected-vs-reported counts) and screenshot attach.
- Content Inspector: per-item and bulk copy, selection, local save, translation/extracted-text notes.
- Export: TXT, Markdown, DOCX (RTL paragraphs), PDF (printToPDF), CSV, JSON, HTML, with save dialog and export history.
- Local SQLite library with additive migration; write-only clipboard bridge.
- NSIS + portable packaging config and the unified GitHub Actions workflow.

## NOT verified / not implemented

- **Not run inside Electron.** No Windows or Electron runtime was available here, so window layout, the `WebContentsView` overlay, native save dialogs and `printToPDF` output have **not** been exercised. Run `pnpm dev` and walk through the checklist below.
- Platform selectors have **not** been tested against live Instagram/TikTok/Facebook/YouTube pages.
- PDF fonts rely on system fonts; bundled Noto Naskh/Nastaliq fonts are still to do. Verify Urdu/Arabic PDF output visually.
- No OCR engine yet (screenshots attach, text is entered manually). No translation providers. No Charlie MJ Language migration. No SRT/VTT export, Smart Clipboard history, backups, portable data-path resolver, or installer testing.
- Authorised platform APIs/OAuth are not integrated; native views show only captured, saved or sample content.

## Manual verification checklist (Windows)

1. `pnpm install` then `pnpm dev`; the logo shows in the sidebar.
2. Social Workspace → each platform renders its native layout; SAMPLE badge visible.
3. Official website → site sits inside the stage (no overlap), resizing the window keeps it aligned, Mobile/Desktop toggle works.
4. Sign in (including YouTube → Google redirect), open a post, load comments, press Capture; check the notice and the Comments tab counts.
5. Copy caption/comment/all, then paste into Notepad. Export each format with Urdu/Arabic text and open the result.
6. Save locally, restart the app, confirm the item is still in Saved.
7. Record results per platform in a compatibility matrix and adjust selectors in `packages/content-extractor/src/page-extractor.ts`.
