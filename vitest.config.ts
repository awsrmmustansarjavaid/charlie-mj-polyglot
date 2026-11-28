import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@pkg': resolve(__dirname, 'packages'), '@renderer': resolve(__dirname, 'apps/desktop/src/renderer') } },
  test: { environment: 'node', include: ['**/*.test.{ts,tsx}'], exclude: ['node_modules/**', 'dist/**', 'out/**', 'release/**'] },
});
