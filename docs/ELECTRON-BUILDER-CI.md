# Electron Builder in GitHub Actions

## Why CI previously failed after packaging

Electron Builder detects GitHub Actions as a CI environment. When no explicit publish mode is supplied, it may infer that artifacts should be published and attempt to read `GH_TOKEN`. That is unnecessary for ordinary build jobs and caused the Windows job to fail after generating the NSIS and portable executables.

## Project policy

All local distribution scripts explicitly pass `--publish never`:

- `pnpm dist:win`
- `pnpm dist:nsis`
- `pnpm dist:portable`

This makes packaging independent of a GitHub Personal Access Token. The unified GitHub Actions workflow uploads build outputs with `actions/upload-artifact`. For tagged releases, `softprops/action-gh-release` publishes the already-built files using the workflow's `GITHUB_TOKEN` and `contents: write` permission.

Do not add a personal access token merely to build Windows artifacts.
