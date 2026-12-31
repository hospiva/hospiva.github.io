import { expect, test } from "bun:test";

test("tsc reads .ts files, frontmatter, templates and client scripts", async () => {
  const run = Bun.spawn(
    ["node_modules/.bin/tsc", "--noEmit", "--runExternalCode", "--pretty", "false", "-p", "tests/types/tsconfig.json"],
    { stdout: "pipe" },
  );
  const output = await new Response(run.stdout).text();
  expect(await run.exited).not.toBe(0);
  const files = [...output.matchAll(/^tests\/types\/([\w-]+\.\w+)\(\d+,\d+\): error TS2322:/gm)].map(
    (match) => match[1],
  );
  expect(new Set(files)).toEqual(new Set(["client-script.astro", "frontmatter.astro", "plain.ts", "template.astro"]));
});
