# GitHub Actions pipeline

Charlie MJ Polyglot uses one workflow: `.github/workflows/charlie-mj-polyglot.yml`.
The previous separate CI, Windows build, dependency audit, and release workflows
have been consolidated into this single pipeline.

## Select a task and runner

Open **GitHub → Actions → Charlie MJ Polyglot → Run workflow**.

- **Task**: `all`, `quality`, `windows-package`, `dependency-audit`, or `release`.
- **Runner**: `windows-latest`, `ubuntu-latest`, or `macos-latest`.
- Windows installer and portable `.exe` packaging require `windows-latest`.
  The workflow stops with an explanatory error if a Windows packaging task is
  selected with another operating system.

Pushes and pull requests to `main` or `develop` run the quality checks on
`windows-latest`. A weekly scheduled run performs the dependency audit on
`ubuntu-latest`. Pushing a `v*.*.*` tag runs the Windows release build and
publishes the generated executables and SHA-256 checksums as a GitHub Release.

## Why the previous Windows packaging failed

Electron Builder validates the application entry point in `package.json` when
it creates the packaged application. The root package now declares
`"main": "./out/main/index.js"`, matching the Electron Vite main-process output.

The former `electron-builder.yml` also referenced `resources/ocr-models` even
though that directory was not part of the repository. That nonexistent
`extraResources` source has been removed. OCR model packaging should be added
when actual model assets are committed and their distribution/licensing is
confirmed.

## pnpm setup

`pnpm/action-setup@v4` reads the pinned pnpm version from the root
`package.json` `packageManager` field. Node setup intentionally does not enable
pnpm caching until a `pnpm-lock.yaml` is committed. The workflow currently
uses `pnpm install --no-frozen-lockfile` because the repository does not yet
contain a lockfile.

## Artifacts

Successful Windows packaging uploads the NSIS installer and portable
executable from `release/*.exe` as a workflow artifact. Tag-triggered releases
also attach the files and `SHA256SUMS.txt` to the GitHub Release.
