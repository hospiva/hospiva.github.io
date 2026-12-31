import sitemap from "@astrojs/sitemap";
import { defineConfig, fontProviders } from "astro/config";
import { resolveSiteOrigin } from "./site-origin.ts";

export default defineConfig({
  site: resolveSiteOrigin(process.env["SITE_ORIGIN"]),
  trailingSlash: "always",
  integrations: [sitemap()],
  image: { layout: "constrained", responsiveStyles: true },
  fonts: [
    {
      provider: fontProviders.local(),
      name: "Manrope",
      cssVariable: "--font-body",
      fallbacks: ["system-ui", "sans-serif"],
      options: { variants: [{ src: ["./src/assets/fonts/manrope-tr.woff2"], weight: "400 800", style: "normal" }] },
    },
  ],
  security: {
    csp: {
      directives: [
        "default-src 'none'",
        "img-src 'self' data:",
        "font-src 'self'",
        "media-src 'self'",
        "connect-src 'self'",
        "manifest-src 'self'",
        "base-uri 'none'",
        "form-action 'none'",
      ],
    },
  },
  vite: { build: { cssTarget: ["chrome111", "edge111", "firefox114", "safari16.4", "ios16.4"] } },
});
