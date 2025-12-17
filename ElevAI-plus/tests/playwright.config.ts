import { defineConfig, devices } from '@playwright/test';


export default defineConfig({
  testDir: './e2e',
  
  
  timeout: 50 * 1000,
   
  //Nombre de tentatives en cas d'échec
  retries: process.env.CI ? 2 : 0,
  
  //Nombre de workers en parallèle
  workers: process.env.CI ? 1 : undefined,
  
  //Reporter
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['list']
  ],
  
  use: {
  
    baseURL: 'http://localhost:3000',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'on-first-retry',
  },

  // Configuration des navigateurs
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },

  ],
  // Démarrer automatiquement le frontend avant les tests
  webServer: {
    command: 'cd ../frontend && npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
  },
});
