// /schema/projects.json: the JSON-LD for every indexable project in one graph,
// so agents can read the whole catalogue without crawling each page.
import { createSchemaEndpoint } from '@jdevalk/astro-seo-graph';
import type { GraphEntity } from '@jdevalk/seo-graph-core';
import { repos, type Repo } from '../../lib/repos';
import { projectDescription, projectIndexable, projectLd } from '../../lib/seo';

export const GET = createSchemaEndpoint<Repo>({
  entries: async () => repos.filter(projectIndexable),
  mapper: (r) => projectLd(r, projectDescription(r), `/og/projects/${r.name}.jpg`) as unknown as GraphEntity[],
});
