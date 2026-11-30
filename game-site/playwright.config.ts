import { defineConfig } from '@playwright/test';

const baseURL = process.env.GAME_QA_URL || 'http://localhost:5051';

export default defineConfig({
  testDir: './qa',
  use: { baseURL },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
  webServer: process.env.GAME_QA_URL ? undefined : {
    command: 'npm run preview -- --strictPort',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
