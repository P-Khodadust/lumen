import { defineConfig } from "@playwright/test";

const port = 3200;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  // More browsers at once fill the memory of an 8 GB laptop, and pages then stall.
  workers: 2,
  forbidOnly: !!process.env.CI,
  use: {
    baseURL: `http://localhost:${port}`,
    channel: "chrome",
    // The light only runs on a graphics chip, which headless Chrome does not use by itself.
    launchOptions: { args: ["--use-angle=gl", "--ignore-gpu-blocklist"] },
  },
  webServer: {
    command: `pnpm build && pnpm start --port ${port}`,
    port,
    reuseExistingServer: !process.env.CI,
  },
});
