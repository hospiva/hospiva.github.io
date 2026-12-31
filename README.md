# Hospiva website

This is the source of the Hospiva marketing website.
Hospiva is a product of Pixelon that helps clinics manage their international patients.
The site is a set of static pages built with Astro and served by GitHub Pages at https://hospiva.github.io.
The product itself does not live here.

## Setup

You need the Bun version named in `.github/workflows/ci.yml` and the Node version named in `.node-version`.

```sh
bun install
bunx playwright install chromium webkit
```

## Commands

| Command | What it does |
| --- | --- |
| `bun run dev` | Starts the development server. |
| `bun run build` | Writes the site to `dist/`. |
| `bun run preview` | Serves the built site. |
| `bun run format` | Formats the code. |
| `bun run check` | Runs the format check, lint, type check and unit tests. |
| `bun run test:dist` | Tests the built files, so build first. |
| `bun run test:e2e` | Builds the test site and tests both sites in real browsers, so build the site first. |
| `bun run verify` | Runs the checks, the build and both tests of the built site. |

## Structure

- `src/pages` holds the routes and nothing else.
- `src/layouts` holds the page frame: head, meta tags and font.
- `src/components` holds one `.astro` file per part, with its browser code in a `.ts` file beside it.
- `src/content` holds every text of the site, typed, one folder per language.
- `src/content/tr/contact.ts` is the only place with contact data and `src/content/tr/pricing.ts` the only place with prices.
- `src/model` holds the behaviour of the site as small functions without DOM, so that they are easy to test.
- `src/assets` holds images, fonts and film files that the build processes.
- `src/styles` holds the reset, the design tokens and the base styles.
- `tests` holds unit tests, tests of the built files, browser tests and type check fixtures.
- `tests/fixture-site` is a second small site for the browser tests, with a test clip and test prices that are never published.

The browser tests find the pages in the build, so a new page is tested without further work.

Site copy is Turkish, everything else in this repository is English.
Shipped text contains no long dashes and no emoji, and a test enforces this.

## Deployment

A pull request runs `.github/workflows/ci.yml`.
A push to `main` runs `.github/workflows/deploy.yml`.
It builds the site once, tests that build and publishes the same files to GitHub Pages.
Nothing is published when a test fails.
Search engines may list the pages only when the site is built for https://hospiva.net.
For every other address each page carries `noindex`.
The site address comes from the GitHub Pages settings, so after a domain change the Deploy workflow has to run once more.

## Rights

All rights reserved, Pixelon.
The fonts keep their own licences, which are stored next to the font files.
