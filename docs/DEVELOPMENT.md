# Development setup

## Requirements

- Windows 10/11 (recommended for packaging validation)
- Node.js 22.12+
- pnpm 9+
- Git

## Install and run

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

## Windows packages

```powershell
pnpm dist:win
```

The first native dependency install may require Windows build tools for `better-sqlite3`. Use the supported Node/Electron ABI and let electron-builder rebuild native modules.
