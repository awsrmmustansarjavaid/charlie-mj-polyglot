# GitHub Actions CI troubleshooting

## pnpm version conflict

The repository pins pnpm in the root `package.json` using `packageManager: pnpm@10.0.0`. Workflows use `pnpm/action-setup@v4` without a separate `version` input. This intentionally keeps one source of truth and prevents the action from detecting two different pnpm versions.

## Dependency installation

Workflows use `pnpm install --no-frozen-lockfile` because this starter repository does not commit a generated `pnpm-lock.yaml` yet. Once a lockfile is generated and committed, change CI installs to `pnpm install --frozen-lockfile` for reproducible builds.

## TypeScript strictness fixes

The browser layout normalizes potentially undefined Electron content-size tuple entries before arithmetic. The dashboard uses a non-null assertion for the first platform entry because the platform list is a non-empty, statically declared tuple-like list.

## Warnings versus failures

Node's `punycode` deprecation notice and dependency deprecation notices are warnings, not the cause of the reported failure. The reported Windows job stopped because `pnpm typecheck` returned TypeScript errors.

## Logo and Windows icon

The supplied SVG is stored in `assets/charlie-mj-polyglot.svg`, copied to the renderer public directory for runtime display, and mirrored under `resources/branding/`. The Windows `.ico` is configured through `win.icon` in `electron-builder.yml`.


## Missing `pnpm-lock.yaml` in GitHub Actions

The Node.js setup action's pnpm cache requires a committed `pnpm-lock.yaml`. If the repository does not yet contain that lockfile, `actions/setup-node` fails before the install step can run. The current workflows intentionally omit `cache: pnpm` until a lockfile is committed, while `pnpm install --no-frozen-lockfile` resolves dependencies during the run.

For reproducible CI, generate and commit the lockfile locally with the pinned package manager (`corepack pnpm install`), then add `cache: pnpm` back to the Node.js setup steps. Keep the `packageManager` field in the root `package.json` as the single source of truth for the pnpm version; do not configure a conflicting pnpm version in `pnpm/action-setup`.
