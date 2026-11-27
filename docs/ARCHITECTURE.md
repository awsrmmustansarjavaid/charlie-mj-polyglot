# Architecture

Charlie MJ Polyglot is a Windows-first Electron application with a React renderer, isolated remote browser views, local SQLite persistence and provider-based OCR/translation/export packages.

## Process boundaries

- **Main process:** owns windows, browser views, sessions, filesystem access and SQLite.
- **Preload:** exposes a narrow, typed API through `contextBridge`; it never exposes Node APIs.
- **Renderer:** displays the local application UI and can only invoke validated IPC methods.
- **Remote browser views:** are untrusted website content. They receive no Node integration and no application preload bridge.

## Browser views

`WebContentsView` instances are created in the main process and attached to the application window. Each view uses a persistent, isolated Chromium partition. The initial browser host allow-list is deliberately narrow. Do not add arbitrary navigation without a security review.

## Content extraction

Extraction is user-triggered and limited to visible, user-accessible page content. Adapters are versioned independently. Platform selectors must be validated against live website behavior and platform terms. Bulk extraction must report the number of accessible comments and must never imply access to hidden or unloaded comments.

## Local data

SQLite is stored under Electron's `userData` directory. Browser profile data remains in Chromium session partitions and is not part of ordinary content backups.

## Charlie MJ Language

The existing extension is an upstream dependency, not a drop-in Electron application. Pure reusable modules will be extracted only after an exact-source audit. Chrome APIs must be isolated behind adapters. The legacy YouTube transcript engine remains authoritative.
