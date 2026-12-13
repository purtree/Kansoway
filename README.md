# Kanso Way by STILLMA

Public website for Best of World Collection, Art Collection and Kanso Way Studio.

## Production

- Site: https://www.kansoway.com
- `kansoway.com` redirects to the existing `www` domain in Vercel.
- Vercel project: `kansoway`.
- Deployable output: **`dist/` only**.
- Three languages: Czech, English and German.
- Eighteen HTML pages: three collection homepages, three Drop 001 details, three Kanso-Link details and nine journal articles.

The website presents collections in preparation and concept studies. Contact actions prepare a message in the visitor's email application; they do not submit an order or accept payment.

## Build and verification

Requires Node.js 22 or later. No runtime packages or frontend framework are used.

```bash
npm run build
npm run check
```

The integrity check requires Python 3. It verifies local links and images, language variants, ARIA references and production metadata. The public build writes canonical URLs, language alternates, Open Graph metadata, `robots.txt` and `sitemap.xml` for the production origin.

For a private local build, run `node build.mjs` without `PUBLIC_SITE=1`. This uses `noindex, nofollow`; the public deployment explicitly selects the production build through `package.json`.

## Source structure

- `editions.mjs`: collection, region, drop, set and Art content.
- `studio-copy.mjs` and `studio-template.mjs`: Kanso-Link content and presentation.
- `content.mjs`, `content.cs.mjs`, `journal.mjs`, `offer-template.mjs`, `logo.mjs`: shared interface, articles, drop details and wordmark.
- `build.mjs`: static generator.
- `dist/styles.css` and `dist/app.js`: responsive presentation and interactions.
- `dist/assets/`: optimised visual studies, logos, fonts and font licences.

The public source contains only website content and its build configuration. Internal strategy documents and business-plan attachments are not part of this release.
