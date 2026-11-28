import { defineConfig } from 'vitest/config';

// Unit tests live in test/. e2e/ belongs to Playwright.
export default defineConfig({
  test: { include: ['test/**/*.test.ts'] },
});
