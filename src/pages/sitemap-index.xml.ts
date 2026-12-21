// sitemap-index.xml: points at one sitemap per page type.
import type { APIRoute } from 'astro';
import { SITE } from '../lib/seo';
import { sitemapGroups } from '../lib/sitemap';

export const GET: APIRoute = () => {
  const items = Object.entries(sitemapGroups())
    .map(([name, entries]) => {
      const mod = entries.reduce((a, [, d]) => (d > a ? d : a), '');
      return `  <sitemap><loc>${SITE}/sitemap-${name}.xml</loc>${mod ? `<lastmod>${mod.slice(0, 10)}</lastmod>` : ''}</sitemap>`;
    })
    .join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</sitemapindex>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
