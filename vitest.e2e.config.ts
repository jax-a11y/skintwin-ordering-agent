import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/tests/e2e/**/*.test.ts'],
    reporters: ['verbose'],
    testTimeout: 120_000,
    hookTimeout: 30_000,
  },
  resolve: {
    conditions: ['import', 'module', 'browser', 'default'],
  },
});
