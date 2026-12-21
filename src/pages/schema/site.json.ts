// /schema/site.json: the site-wide entities (studio, founder, website) and
// one CollectionPage per category.
import { createSchemaEndpoint } from '@jdevalk/astro-seo-graph';
import type { GraphEntity } from '@jdevalk/seo-graph-core';
import { shelves, type Shelf } from '../../lib/repos';
import { SITE, isLine, lineUrl, siteGraph } from '../../lib/seo';

type Entry = { kind: 'site' } | { kind: 'category'; shelf: Shelf };

export const GET = createSchemaEndpoint<Entry>({
  entries: async () => [
    { kind: 'site' },
    ...shelves()
      .filter((s) => isLine(s.id))
      .map((shelf) => ({ kind: 'category' as const, shelf })),
  ],
  mapper: (e) =>
    (e.kind === 'site'
      ? siteGraph
      : [
          {
            '@type': 'CollectionPage',
            '@id': `${SITE}${lineUrl(e.shelf.id)}#webpage`,
            url: `${SITE}${lineUrl(e.shelf.id)}`,
            name: e.shelf.title,
            description: e.shelf.blurb,
            isPartOf: { '@id': `${SITE}/#website` },
            hasPart: e.shelf.items.map((r) => ({ '@id': `${SITE}/projects/${r.name}/#code` })),
          },
        ]) as unknown as GraphEntity[],
});
