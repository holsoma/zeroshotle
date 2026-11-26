import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/browser",
  workers: 1,
  use: {
    baseURL: process.env.TEST_URL || "http://127.0.0.1:4400",
    channel: process.env.PW_CHANNEL || undefined,
  },
  webServer: process.env.TEST_URL
    ? undefined
    : {
        command: "npm run start -- --hostname 127.0.0.1 --port 4400",
        url: "http://127.0.0.1:4400",
        reuseExistingServer: true,
      },
});
