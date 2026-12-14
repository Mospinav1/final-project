import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 30_000,
  use: { baseURL: "http://localhost:4173", serviceWorkers: "block", launchOptions: process.env.CI ? {} : { executablePath: "/opt/pw-browsers/chromium" } },
  webServer: { command: "node scripts/static-server.mjs", port: 4173, reuseExistingServer: true },
  projects: [
    { name: "iphone", use: { ...devices["iPhone 15"], browserName: "chromium" } },
    { name: "android", use: { ...devices["Pixel 7"] } },
  ],
});
