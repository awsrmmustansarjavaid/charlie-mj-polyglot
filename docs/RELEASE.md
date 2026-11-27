# Release procedure

1. Update the version in `package.json`.
2. Run `pnpm typecheck`, `pnpm lint`, `pnpm test` and `pnpm build`.
3. Build on a Windows runner with `pnpm dist:win`.
4. Test installer and portable artifacts on clean Windows 10/11 VMs.
5. Generate SHA-256 checksums and publish release notes.
6. Sign binaries when a code-signing certificate is configured.

Do not label the current foundation as v1.0.0 until all acceptance criteria in the product blueprint have passed.
