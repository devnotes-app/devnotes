import { defineConfig } from '@playwright/test';

process.loadEnvFile('.env'); // this worktree's PORT
const url = `http://localhost:${process.env.PORT}`;

export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: url, viewport: { width: 1280, height: 800 } },
  webServer: {
    command: 'npx tsx src/server.ts',
    url,
    reuseExistingServer: false,
  },
});
