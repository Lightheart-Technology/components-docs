import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:4917/components-docs/";
export default defineConfig({
  testDir: "tests",
  workers: 2,
  use: { baseURL, viewport: { width: 1440, height: 960 } },
  webServer: { command: "node scripts/serve.mjs", url: baseURL },
});
