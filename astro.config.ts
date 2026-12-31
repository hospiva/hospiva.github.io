import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";
import { resolveSiteOrigin } from "./site-origin.ts";

export default defineConfig({
  site: resolveSiteOrigin(process.env["SITE_ORIGIN"]),
  trailingSlash: "always",
  integrations: [sitemap()],
  // Styles, scripts and pictures stay files of their own, so that the policy below needs no exception.
  build: { inlineStylesheets: "never" },
  security: {
    csp: {
      directives: [
        "default-src 'none'",
        "img-src 'self'",
        "font-src 'self'",
        "media-src 'self'",
        "base-uri 'none'",
        "form-action 'none'",
      ],
    },
  },
  vite: {
    build: { assetsInlineLimit: 0, cssTarget: ["chrome111", "edge111", "firefox114", "safari16.4", "ios16.4"] },
  },
});
