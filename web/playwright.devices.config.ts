import { defineConfig, devices } from "@playwright/test";
import baseConfig from "./playwright.config";

export default defineConfig(baseConfig, {
  testDir: "./tests/devices",
  outputDir: "./device-test-results",
  reporter: [["list"], ["html", { open: "never", outputFolder: "device-playwright-report" }]],
  workers: 1,
  use: {
    storageState: { cookies: [], origins: [] },
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "iphone-portrait", use: { ...devices["iPhone 13"] } },
    { name: "iphone-landscape", use: { ...devices["iPhone 13 landscape"] } },
    {
      name: "desktop-16-9",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1920, height: 1080 } },
    },
    {
      name: "mac-safari",
      use: { ...devices["Desktop Safari"], viewport: { width: 1440, height: 900 } },
    },
  ],
});
