// schemamap.xml: lists the schema endpoints (referenced from robots.txt).
import { createSchemaMap } from '@jdevalk/astro-seo-graph';
import { repos } from '../lib/repos';
import { SITE } from '../lib/seo';

const newest = new Date(repos.reduce((a, r) => (r.pushedAt > a ? r.pushedAt : a), ''));

export const GET = createSchemaMap({
  siteUrl: SITE,
  entries: [
    { path: '/schema/site.json', lastModified: newest },
    { path: '/schema/projects.json', lastModified: newest },
  ],
});
