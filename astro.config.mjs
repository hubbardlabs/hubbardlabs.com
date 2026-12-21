import { defineConfig } from 'astro/config';
import { existsSync, readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import seoGraph from '@jdevalk/astro-seo-graph/integration';

const SITE = 'https://hubbardlabs.com';
// Same key as src/data/site.ts (served at /<key>.txt).
const INDEXNOW_KEY = '46bf0b36e8532c87e8a578147c71a9c5';

// Ping IndexNow only from the production deploy. Local builds and preview
// deploys would submit URLs the live host isn't serving yet, which gets the
// key rejected. Cloudflare Pages sets these variables on every build.
const isProductionBuild = process.env.CF_PAGES === '1' && process.env.CF_PAGES_BRANCH === 'main';

// Content-Security-Policy for public/_headers. Inline scripts are allowed by
// their sha256 hash, collected from the built pages, so the policy stays
// strict and updates itself whenever a script changes.
const cspHashes = () => ({
  name: 'csp-hashes',
  hooks: {
    'astro:build:done': ({ dir, logger }) => {
      const root = fileURLToPath(dir);
      const hashes = new Set();
      const walk = (d) => {
        for (const f of readdirSync(d)) {
          const p = join(d, f);
          if (statSync(p).isDirectory()) walk(p);
          else if (p.endsWith('.html')) {
            for (const [, attrs, body] of readFileSync(p, 'utf8').matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
              if (/\bsrc=|application\/ld\+json/.test(attrs) || !body) continue;
              hashes.add(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
            }
          }
        }
      };
      walk(root);
      const ga = 'https://*.googletagmanager.com';
      const gaData = 'https://*.google-analytics.com https://*.analytics.google.com';
      const csp = [
        "default-src 'self'",
        `script-src 'self' ${[...hashes].sort((a, b) => a.localeCompare(b)).join(' ')} ${ga} https://static.cloudflareinsights.com`,
        "style-src 'self' 'unsafe-inline'",
        "font-src 'self'",
        `img-src 'self' data: ${ga} ${gaData}`,
        "media-src 'self'",
        `connect-src 'self' ${ga} ${gaData} https://cloudflareinsights.com`,
        "frame-ancestors 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "object-src 'none'",
      ].join('; ');
      const file = join(root, '_headers');
      writeFileSync(file, readFileSync(file, 'utf8').replace('Content-Security-Policy: __CSP__', `Content-Security-Policy: ${csp}`));
      logger.info(`_headers: CSP allows ${hashes.size} inline scripts by hash`);
    },
  },
});

export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  integrations: [
    cspHashes(),
    seoGraph({
      // Build-time checks: one H1 per page, no duplicate titles or
      // descriptions, alt text on every image, SERP-length metadata,
      // and internal links that resolve to a built page.
      validateH1: true,
      validateUniqueMetadata: true,
      validateImageAlt: true,
      validateMetadataLength: true,
      validateInternalLinks: true,
      ...(isProductionBuild && {
        indexNow: { key: INDEXNOW_KEY, host: 'hubbardlabs.com', siteUrl: SITE },
      }),
      llmsTxt: {
        title: 'Hubbard Labs',
        siteUrl: SITE,
        summary:
          "Brandon Hubbard's engineering studio: open-source Rust ports of research code, on-device AI, Cloudflare edge tools, and Astro and WordPress plugins. Every project page has a markdown copy at the same URL with .md instead of the trailing slash.",
        // Topic tag pages are thin by design; leave them to the HTML site,
        // and pages marked noindex (thin project pages) stay out too.
        filter: (url) => {
          if (/\/topics\/[^/]+\/$/.test(url) || url.includes('/404')) return false;
          const file = `dist${new URL(url, SITE).pathname}index.html`;
          return !(existsSync(file) && /<meta name="robots" content="noindex/.test(readFileSync(file, 'utf8')));
        },
      },
    }),
  ],
});
