import { existsSync, globSync } from "node:fs";
import process from "node:process";

/** The widths that every page is tested in. */
export const widths = [320, 360, 390, 430, 768, 1024, 1440];

function routesOf(folder: string): string[] {
  if (!existsSync(`${folder}/`)) throw new Error(`${folder} is missing, build the site first (${process.cwd()})`);
  return globSync("**/*.html", { cwd: folder })
    .map((file) => `/${file.replace(/index\.html$/, "")}`)
    .toSorted();
}

/** Every page of the build, so that a new page is tested without a change here. */
export const siteRoutes = routesOf("dist");
export const fixtureOrigin = "http://localhost:4330";
export const fixtureRoutes = routesOf("dist-fixtures")
  .filter((route) => route !== "/404.html")
  .map((route) => `${fixtureOrigin}${route}`);
