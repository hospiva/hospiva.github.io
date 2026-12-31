import { join } from "node:path";

/** Astro runs one preview server per project, and the tests need that one for the site itself. */
Bun.serve({
  port: 4330,
  async fetch(request) {
    const { pathname } = new URL(request.url);
    const file = Bun.file(join("dist-fixtures", pathname.endsWith("/") ? `${pathname}index.html` : pathname));
    return (await file.exists()) ? new Response(file) : new Response(null, { status: 404 });
  },
});
