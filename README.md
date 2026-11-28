# Charlie MJ Polyglot

**Every Post. Every Language. One Workspace.**

Charlie MJ Polyglot is a Windows-first, local-first desktop workspace for social browsing, multilingual content capture, OCR, translation, language learning and document export. It is designed to integrate the existing [Charlie MJ Language](https://github.com/awsrmmustansarjavaid/charlie-mj-language) project as a shared learning core while keeping that Chrome extension independently maintainable.

![Charlie MJ Polyglot mark](resources/branding/charlie-mj-polyglot.svg)

> **Development status: foundation / pre-release.** This repository contains a working Electron/React application shell, secure browser-view foundation, local SQLite initialization, shared contracts, export primitives (TXT, Markdown, DOCX), tests, documentation and Windows packaging configuration. It is not yet the complete v1.0.0 product. Platform-specific extraction, OCR engines/models, translation providers, full extension migration, PDF/CSV/JSON/HTML exporters, backup UI and verified portable data handling remain implementation work.

## Product scope

- Embedded Chromium browser for Instagram, TikTok, Facebook and YouTube.
- Mobile-style and desktop viewport modes.
- Isolated persistent browser sessions.
- User-triggered capture of visible page text.
- Caption/comment extraction adapters (platform-specific compatibility work pending).
- Screenshot capture and offline/online OCR architecture.
- Translation and language-learning provider architecture.
- Local SQLite content library.
- TXT, Markdown and DOCX export primitives; more formats planned.
- Windows NSIS installer and portable packaging targets.

## Branding

The official Charlie MJ Polyglot logo is maintained in `assets/` and mirrored in `resources/branding/` for Windows packaging. The renderer uses the public copy in `apps/desktop/src/renderer/public/`.

## Technology

Electron, React, TypeScript, Vite, SQLite (`better-sqlite3`), Zod, Zustand-ready architecture, Vitest, electron-builder and GitHub Actions.

## Requirements

- Node.js 22.12 or newer
- pnpm 9 or newer
- Windows 10/11 recommended for installer testing

## Quick start

```powershell
corepack enable
pnpm install
pnpm dev
```

## Quality checks

```powershell
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

## Windows packaging

```powershell
pnpm dist:win
```

Artifacts are written to `release/`. A signed production build requires a code-signing certificate.

## Charlie MJ Language integration

Upstream: https://github.com/awsrmmustansarjavaid/charlie-mj-language

The upstream extension must be audited at a pinned commit before source is migrated. Chrome Manifest V3 runtime code is not directly executable inside Electron. Preserve the MIT license and attribution, extract pure shared modules, add desktop adapters for Chrome APIs and keep the legacy YouTube transcript engine authoritative. See [LANGUAGE-INTEGRATION.md](docs/LANGUAGE-INTEGRATION.md).

## Security and platform boundaries

Remote websites are untrusted. The app disables Node integration in browser views, enables context isolation and sandboxing, validates IPC inputs, denies browser permissions by default and restricts navigation to an HTTPS allow-list. Extraction is user-triggered and limited to accessible page content. The app does not bypass login, CAPTCHAs, private-account controls, hidden comments or platform rate limits.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Development](docs/DEVELOPMENT.md)
- [Security](docs/SECURITY.md)
- [Platform adapters](docs/PLATFORM-ADAPTERS.md)
- [OCR](docs/OCR-GUIDE.md)
- [Translation](docs/TRANSLATION-GUIDE.md)
- [Export Manager](docs/EXPORT-GUIDE.md)
- [Charlie MJ Language integration](docs/LANGUAGE-INTEGRATION.md)
- [Installation](docs/INSTALLATION.md)
- [Portable edition](docs/PORTABLE-GUIDE.md)
- [Backup and restore](docs/BACKUP-RESTORE.md)
- [User guide](docs/USER-GUIDE.md)
- [Release process](docs/RELEASE.md)

## License

This new repository is licensed under MIT. Reused upstream source files must retain their original copyright and license notices.


## What's new in v0.2.0

A **Native Social Workspace** (default) with an optional **Official website** mode, structured capture, per-item copy and a full export panel (Word, PDF, Markdown, Text, CSV, JSON, HTML). See [docs/NATIVE-WORKSPACE.md](docs/NATIVE-WORKSPACE.md) and [docs/BUILD-STATUS.md](docs/BUILD-STATUS.md) for exactly what is and is not verified.
