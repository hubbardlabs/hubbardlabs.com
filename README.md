# hubbardlabs.com

The experiment bench of Hubbard Labs: every public repo, grouped by bench, with a page for each one.
Built with Astro 7, no UI framework, two self-hosted fonts, and motion rendered with rastercut.

```bash
npm install        # or: vp install
npm run dev        # http://localhost:4321
npm run build      # static site in dist/ (457 pages)
npm run check      # vp check: format, lint and type-check
```

## Tooling: Vite+

The project uses [Vite+](https://viteplus.dev/) (`vite-plus`) for formatting (Oxfmt), linting (Oxlint, type-aware) and type-checking, all through `vp check`. Settings are in `vite.config.ts`. `vite` is overridden to Vite+'s core in `package.json`, so Astro builds on it too.

- **Astro still owns dev and build.** Use `npm run dev` / `vp run dev` and `npm run build` / `vp run build`. The built-in `vp dev` and `vp build` run plain Vite and won't build an Astro site.
- **Pre-commit hook:** `npm install` runs `vp config`, which points git at `.vite-hooks/`. Each commit then runs `vp check --fix` on the staged files.
- **Formatting** matches the existing style (single quotes, 140 columns). Generated folders, `public/`, `media-src/` and Markdown are skipped.
- The global `vp` CLI is optional: `curl -fsSL https://vite.plus | bash`. Without it, use `npx vp …` or the npm scripts.

## How it's put together

| Path | What it is |
|---|---|
| `src/data/repos.json` | Public repos from the GitHub API. Refresh with `npm run sync`. |
| `src/data/readmes/` | Each repo's README, shown as "Field notes" on its page. Refresh with `npm run sync:readmes`. |
| `src/data/names.ts` | Display names for every project ("Cloudflare D1 for WordPress" for `wp-cloudflare-d1`). The slug stays the URL. New repos fall back to their slug until you add a name. |
| `src/data/categories.ts` | The benches (categories), which repo sits on which, featured write-ups and release stages. Unlisted repos land on "Fresh off the bench". |
| `src/pages/index.astro` | Home: live HL mark intro, latest-push ticker, stats, featured experiment, the index. |
| `src/components/Preloader.astro` | First-visit loader: a disc of glyphs spelled from your repo names around the HL mark, then a dissolve. Once per session, skipped with reduced motion. |
| `src/components/LogoMark.astro` | The "pixel assemble" logo sting running live in the browser (full version once per session, short replay after, static with reduced motion). Tiles lean away from the cursor. |
| `src/components/RepoIndex.astro` | Filterable, searchable index (`/` focuses search, Esc clears). |
| `src/pages/brand.astro` + `public/brand/` | Brand guidelines page and outlined SVG logo files. |
| `src/pages/projects/[slug].astro` | Auto-generated page for every repo, with README field notes. |
| `src/pages/categories/[id].astro` | One hub page per line (category). |
| `src/pages/topics/` | `/topics/` index and one page per GitHub topic. |
| `src/lib/seo.ts` | Titles, descriptions, noindex rules and schema.org data for every page. |
| `src/lib/readme.ts` | Cleans READMEs into field notes: no badges or images, no licence/contributing boilerplate, cut at a section boundary. |
| `src/pages/sitemap.xml.ts`, `public/robots.txt` | Sitemap (indexable pages only) and robots file. |
| `public/og/` | Share cards for every project and line. Re-render with `npm run og`. |
| `src/pages/projects/apfel-rs.astro` | Full write-up for apfel-rs. Copy it to give another repo the same treatment, then add the name to `featured`. |
| `media-src/pieces/*.html` | rastercut compositions (hero terminal, architecture, benchmarks). |
| `public/media/apfel-rs/` | Rendered MP4s and poster frames used on the page. |

## SEO rules

- Project pages with under 150 words of real content, and topics with fewer than 3 projects, get `noindex, follow` and stay out of the sitemap. They index on their own once a README fills in or a topic grows.
- Titles follow `name: what it does | Hubbard Labs` within 60 characters; descriptions are 70–160 characters.
- Titles must be 30–65 characters. Display names too short for that get a tagline from `taglines` in `src/data/names.ts`.
- Every page carries one linked JSON-LD graph: Organization, Person and WebSite (with a SearchAction for `/?q=`), plus a WebPage, ItemPage or CollectionPage for the page itself. Project pages add SoftwareSourceCode and breadcrumbs.
- Indexable pages get `max-snippet:-1, max-image-preview:large`; noindex pages drop the canonical.
- `@jdevalk/astro-seo-graph` checks every build: one H1 per page, unique titles and descriptions, title and description length, image alt text and internal links. Fix its warnings before shipping.

### What the build publishes for crawlers and agents

| Path | What it is |
| --- | --- |
| `/sitemap-index.xml` | Sitemap index → `sitemap-pages`, `-categories`, `-projects`, `-topics` |
| `/robots.txt` | Sitemap, `Schemamap:` and `Content-Signal:` lines |
| `/feed.xml` | RSS: newest 50 projects with full field notes |
| `/llms.txt` | Generated after the build; skips topic and noindex pages |
| `/projects/<slug>.md` | Markdown copy of each project page |
| `/schema/projects.json`, `/schema/site.json`, `/schemamap.xml` | The JSON-LD for the whole site |
| `/.well-known/api-catalog` | RFC 9727 list of the endpoints above |
| `/<key>.txt` | IndexNow key (`indexNowKey` in `src/data/site.ts`) |

`public/_headers` and `public/_redirects` are for Cloudflare Pages (Netlify reads them too): long caching for hashed assets and fonts, a `Link` header to the files above, and 301s from the old `/lab/` and `/lines/` URLs. IndexNow pings only run on the Cloudflare Pages production branch (`CF_PAGES_BRANCH=main`); change the check in `astro.config.mjs` for another host.

## Ranking: which projects come first

Every list (home index, projects, categories, topics, Lab picks) sorts best-first:

```
score = 45% wow + 30% use + 25% readiness   (out of 100; featured projects always first)
```

- **wow** and **use** (1–5) are editorial ratings in `src/data/picks.ts`, judged from each README: how original or ambitious the project is, and how many people would use it.
- **readiness** is measured in `src/lib/rank.ts` from README length, plus a bump for a docs site or a release stage.
- The top 18 get a **Pick** tag; the best six with a `note` appear in **Lab picks** on the home page.

New repos without a rating rank as 2/2 until scored. To re-rank, edit the ratings (or ask Claude to re-evaluate the new READMEs) and rebuild.

## Deploying

hubbardlabs.com is served by the Cloudflare Worker `hubbardlabs-site` (static assets only, no Worker script), configured in `wrangler.jsonc`. It's also at https://hubbardlabs-site.hubbard.workers.dev/.

```bash
npm run deploy   # builds, then uploads dist/ with `wrangler deploy`
```

The first run opens a browser to sign in to Cloudflare. To undo a deploy, roll back to the previous version under the Worker's Deployments tab. `public/_headers` sets the security headers; the build fills in the Content-Security-Policy with a hash of each inline script, so a new third-party script needs its host added in `cspHashes` in `astro.config.mjs`.

## Analytics

Google Analytics 4 (`ga4` in `src/data/site.ts`) loads on production builds only, never under `astro dev`. Consent Mode v2 defaults: advertising storage, ad personalisation and Google signals are always off; analytics cookies are on, except in the EEA, UK and Switzerland or when the browser sends Global Privacy Control. gtag.js is fetched on the first interaction or 3.5 s after load to keep it off the critical path. If you change any of this, update `/legal/privacy/` and `/legal/cookies/`.

## Refreshing content

```bash
npm run sync           # repo list from GitHub
npm run sync:readmes   # READMEs into src/data/readmes/
npm run og             # share cards (pip install playwright && playwright install chromium)
```

## Re-rendering the motion

```bash
RASTERCUT=../rastercut/target/release/rastercut npm run media
```

`media-src/build.py` wraps each piece with the shared brand head; the script then runs `rastercut check`, renders the MP4 and grabs JPEG and WebP poster frames with ffmpeg.

## Adding a write-up for another repo

1. Copy `src/pages/projects/apfel-rs.astro` to `src/pages/projects/<repo>.astro` and rewrite the content.
2. Add the repo name to `featured` (and optionally `stages`) in `src/data/categories.ts`.
3. Add pieces named `<repo>-*.html` in `media-src/pieces/` if it gets its own motion.
