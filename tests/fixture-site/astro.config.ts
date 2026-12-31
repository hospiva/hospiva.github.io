import config from "../../astro.config.ts";

/** A second site for the browser tests. It shows parts of the real site in states that the content does not have yet. */
export default { ...config, srcDir: "./tests/fixture-site/src", outDir: "./dist-fixtures" };
