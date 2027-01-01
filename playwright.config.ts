import { defineConfig } from "@playwright/test";

const port = 4329;
const ci = !!process.env["CI"];

// Astro moves the server to the background when it detects a coding agent, and Playwright then loses it.
const env = { ASTRO_PREVIEW_BACKGROUND: "0" };

// WebKit on Linux suspends a muted video that leaves the window, which can crash GStreamer and can start a paused film
// again. Apple's player does not do this, so the film has to be stopped by the site alone here too.
const webkitEnv = { ...process.env, WEBKIT_GST_ALLOW_PLAYBACK_OF_INVISIBLE_VIDEOS: "1" };

export default defineConfig({
  testDir: "tests/e2e",
  testMatch: "*.e2e.ts",
  forbidOnly: ci,
  fullyParallel: true,
  workers: ci ? "100%" : 2,
  reporter: ci ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL: `http://localhost:${port}` },
  webServer: { command: `bun run preview -- --port ${port}`, port, env, reuseExistingServer: false },
  projects: [
    { name: "chromium", use: { browserName: "chromium" } },
    { name: "webkit", use: { browserName: "webkit", launchOptions: { env: webkitEnv } } },
  ],
});
