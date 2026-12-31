import { defineConfig } from "@playwright/test";

const port = 4329;
const ci = !!process.env["CI"];

// Astro moves the server to the background when it detects a coding agent, and Playwright then loses it.
const env = { ASTRO_PREVIEW_BACKGROUND: "0" };

export default defineConfig({
  testDir: "tests/e2e",
  testMatch: "*.e2e.ts",
  forbidOnly: ci,
  fullyParallel: true,
  workers: ci ? "100%" : 2,
  reporter: ci ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL: `http://localhost:${port}` },
  webServer: [
    { command: `bun run preview -- --port ${port}`, port, env, reuseExistingServer: false },
    // The port also stands in tests/e2e/routes.ts.
    { command: "bun tests/fixture-site/serve.ts", port: 4330, reuseExistingServer: false },
  ],
  projects: [
    { name: "chromium", use: { browserName: "chromium" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
});
