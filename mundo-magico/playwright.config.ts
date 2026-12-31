import { defineConfig, devices } from 'playwright/test';

const external = process.env.BASE_URL;

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 180_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: external ?? 'http://localhost:4173', screenshot: 'only-on-failure', contextOptions: { reducedMotion: 'reduce' } },
  webServer: external ? undefined : { command: 'npm run preview', url: 'http://localhost:4173', reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'webkit-iphone-390', use: { ...devices['iPhone 14'], viewport: { width: 390, height: 844 } } },
    { name: 'webkit-iphone-430', use: { ...devices['iPhone 14 Pro Max'], viewport: { width: 430, height: 932 } }, testIgnore: /levels\.spec/ },
    { name: 'chromium-phone', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
    { name: 'chromium-desktop', use: { viewport: { width: 1440, height: 900 } }, testIgnore: /levels\.spec/ },
    { name: 'webkit-tablet', use: { ...devices['iPad (gen 7)'] }, testIgnore: /levels\.spec/ },
    { name: 'firefox-desktop', use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 800 } } },
  ],
});
