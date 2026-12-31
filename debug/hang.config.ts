import { defineConfig } from "@playwright/test";
import base from "../playwright.config.ts";

export default defineConfig({
  ...base,
  testDir: ".",
  testMatch: "*.probe.ts",
  outputDir: "../test-results",
  timeout: 150_000,
  reporter: [["list"], ["html", { open: "never", outputFolder: "../playwright-report" }]],
  webServer: { ...(base.webServer as object), cwd: ".." } as never,
});
