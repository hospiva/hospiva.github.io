import { existsSync, globSync } from "node:fs";
import process from "node:process";

/** The widths that every page is tested in. */
export const widths = [320, 360, 390, 430, 768, 1024, 1440, 1920];

if (!existsSync("dist/")) throw new Error(`dist is missing, build the site first (${process.cwd()})`);

/** Every page of the build, so that a new page is tested without a change here. */
export const siteRoutes = globSync("**/*.html", { cwd: "dist" })
  .map((file) => `/${file.replace(/index\.html$/, "")}`)
  .toSorted();
