import { defineConfig } from "@playwright/test";

const port = 4329;

export default defineConfig({
  testDir: "tests/e2e",
  testMatch: "*.e2e.ts",
  forbidOnly: !!process.env["CI"],
  workers: 1,
  reporter: process.env["CI"] ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL: `http://localhost:${port}` },
  webServer: {
    command: `bun run preview -- --port ${port}`,
    port,
    reuseExistingServer: false,
    // Astro moves the server to the background when it detects a coding agent, and Playwright then loses it.
    env: { ASTRO_PREVIEW_BACKGROUND: "0" },
  },
  projects: [
    { name: "chromium", use: { browserName: "chromium" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
});
