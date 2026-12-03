import { defineConfig, devices } from "@playwright/test";

// Projects:
//   phone  dev server, walks every screen on an iPhone-size viewport and
//          saves screenshots to screenshots/ for review
//   prod   production build (vite preview): the strict CSP is only added at
//          build time, so this is where CSP problems show up
//
//   npm run e2e    both

const phone = {
  ...devices["iPhone 13"],
  // Uses the installed Edge locally. In CI, set PW_CHANNEL=chromium after
  // `npx playwright install chromium`.
  browserName: "chromium" as const,
  channel: process.env.PW_CHANNEL ?? "msedge",
};

export default defineConfig({
  testDir: "e2e",
  outputDir: "test-results",
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: { trace: "retain-on-failure" },
  projects: [
    { name: "phone", testIgnore: /prod\.spec\.ts/, use: { ...phone, baseURL: "http://127.0.0.1:5199/" } },
    { name: "prod", testMatch: /prod\.spec\.ts/, use: { ...phone, baseURL: "http://127.0.0.1:5198/" } },
  ],
  webServer: [
    {
      command: "npx vite --host 127.0.0.1 --port 5199 --strictPort",
      url: "http://127.0.0.1:5199/",
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: "npm run build && npx vite preview --host 127.0.0.1 --port 5198 --strictPort",
      url: "http://127.0.0.1:5198/",
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
