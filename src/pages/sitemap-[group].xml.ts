// sitemap-pages.xml, sitemap-categories.xml, sitemap-projects.xml, sitemap-topics.xml
import type { APIRoute, GetStaticPaths } from 'astro';
import { SITE } from '../lib/seo';
import { sitemapGroups, type Entry } from '../lib/sitemap';

export const getStaticPaths: GetStaticPaths = () =>
  Object.entries(sitemapGroups()).map(([group, entries]) => ({ params: { group }, props: { entries } }));

export const GET: APIRoute = ({ props }) => {
  const body = (props.entries as Entry[])
    .map(([p, d]) => `  <url><loc>${SITE}${p}</loc>${d ? `<lastmod>${d.slice(0, 10)}</lastmod>` : ''}</url>`)
    .join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
    {
      headers: { 'Content-Type': 'application/xml; charset=utf-8' },
    },
  );
};
