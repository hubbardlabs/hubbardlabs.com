// /.well-known/api-catalog (RFC 9727): machine-readable list of the site's
// data endpoints for agents.
import { createApiCatalog } from '@jdevalk/astro-seo-graph';
import { SITE } from '../../lib/seo';

export const GET = createApiCatalog({
  siteUrl: SITE,
  schemaEndpoints: [
    { path: '/schema/projects.json', schemaType: 'SoftwareSourceCode' },
    { path: '/schema/site.json', schemaType: 'CollectionPage' },
  ],
  schemaMap: { path: '/schemamap.xml' },
  additional: [
    { anchor: '/feed.xml', type: 'https://www.rssboard.org/rss-specification' },
    { anchor: '/llms.txt', type: 'https://llmstxt.org/' },
  ],
});
