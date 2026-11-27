import { defineConfig } from '@playwright/test';

const production = process.env.TEST_BUILD === '1';
const port = production ? 4173 : 5173;
const baseURL = 'http://localhost:' + port;

export default defineConfig({
 testDir: './tests',
 use: { baseURL, launchOptions: { executablePath: process.env.BROWSER_PATH } },
 webServer: {
  command: 'npm run ' + (production ? 'preview' : 'dev') + ' -- --port ' + port + ' --strictPort',
  url: baseURL,
  reuseExistingServer: true,
 },
});
