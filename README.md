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
| `bun run test:e2e` | Tests the built site in real browsers, so build first. |
| `bun run verify` | Runs the checks, the build and both tests of the built site. |

## Structure

- `src/pages` holds the routes and nothing else.
- `src/layouts` holds the page frame: head, meta tags, header, footer and contact bar.
- `src/layouts/TextPage.astro` is the frame of the pages of plain text, Turkish first and English below.
- `src/components` holds one `.astro` file per part, with its browser code in a `.ts` file beside it.
- `src/content` holds every text of the site, typed, one folder per language.
- The two text pages carry their English version on the same page, so both versions stand in `src/content/tr`, in `app-privacy.ts` and `data-deletion.ts`.
- `src/content/tr/contact.ts` is the only place with contact data and `src/content/tr/pricing.ts` the only place with prices.
- The religious holidays in `contact.ts` are listed by date up to May 2028, and the list has to be continued before then.
- `src/model` holds the behaviour of the site as small functions without DOM, so that they are easy to test.
- `src/scripts/main.ts` starts the browser code of the parts and connects them.
- `src/scripts/stages.ts` runs everything that follows the scroll position in one animation frame.
- `src/scripts/boot.js` runs before the first paint and marks whether the script runs and whether the visitor accepts motion.
- `src/assets` holds images, fonts and film files, which the build copies as they are.
- `src/styles/site.css` loads the styles of every page in their order, `src/styles/pages.css` those of the pages behind the home page.
- `tests` holds unit tests, tests of the built files, browser tests and type check fixtures.

The browser tests find the pages in the build, so a new page is tested without further work.

Every page is complete without script and with reduced motion.
The pages load nothing from other sites, set no cookie and store nothing in the browser.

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
