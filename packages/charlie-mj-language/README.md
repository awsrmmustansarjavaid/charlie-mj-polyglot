# Charlie MJ Language shared-core integration

Upstream project: https://github.com/awsrmmustansarjavaid/charlie-mj-language

This package is the integration boundary for reusable language-learning functionality. The original Chrome extension must remain independently buildable. Do not copy its Manifest V3 runtime into Electron or assume `chrome.*` APIs exist in the desktop process.

## Required audit before migration

1. Obtain the upstream source snapshot and record the exact commit SHA.
2. Inspect `manifest.json`, service workers, content scripts, storage keys, transcript engines and licensing.
3. Identify pure JavaScript modules that can be shared without browser globals.
4. Implement adapters for extension storage, messaging and lifecycle APIs.
5. Preserve `legacy-youtube` transcript authority and timestamp synchronization.
6. Add regression tests before moving any code.
7. Preserve MIT license and copyright notices for reused source files.

## Current status

The upstream repository source has not yet been vendored into this workspace. This package is an explicit integration boundary, not a claim that the full extension has already been migrated.
