import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/tests/**/*.test.ts'],
    exclude: ['src/tests/e2e/**'],
    reporters: ['verbose'],
  },
  resolve: {
    conditions: ['import', 'module', 'browser', 'default'],
  },
});
