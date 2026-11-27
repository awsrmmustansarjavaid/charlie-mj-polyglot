# Build status and release honesty

This source snapshot is **Phase 1 foundation / pre-release v0.1.0**, not the completed v1.0.0 product described by the blueprint.

## Present in this snapshot

- Electron + React desktop shell and branded dashboard.
- Secure preload boundary and isolated Chromium `WebContentsView` sessions.
- Platform quick-launch for Instagram, TikTok, Facebook and YouTube.
- User-triggered visible-page text capture.
- SQLite initialization and starter schema.
- Platform adapter contracts and four conservative adapter placeholders.
- OCR and translation provider contracts.
- TXT, Markdown and DOCX export primitives.
- Unit test examples, documentation and GitHub Actions workflows.
- NSIS and portable packaging targets.

## Not yet implemented or verified

- Live platform-specific caption/comment extraction and injected per-item copy buttons.
- Full comment collection UX and accessibility-state accounting.
- Screenshot capture workflow and actual OCR engine/model integration.
- OCR language model accuracy for English, Urdu, Arabic, Persian and Turkish.
- Online OCR/translation providers and consent UX.
- Full Charlie MJ Language source migration and regression suite.
- Full learning library, content-library UI, Smart Clipboard and backups.
- PDF, CSV, JSON, HTML, SRT and VTT exporters; DOCX RTL typography verification.
- Portable data-path resolver and installer/uninstaller testing.
- Windows build and runtime verification.

## Verification limitation

Dependency installation and compilation could not be run in the build environment because access to the npm package registry was unavailable. The source includes reproducible local commands in `docs/DEVELOPMENT.md` and CI workflows to perform these checks on GitHub Actions.

Do not publish this snapshot as a finished v1.0.0 release. Complete the outstanding implementation and acceptance tests first.
