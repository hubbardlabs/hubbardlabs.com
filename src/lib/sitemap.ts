// The URLs in each sitemap, split by type so Search Console can report
// indexing per group. Thin pages (noindex) stay out until they have content.
import { repos, shelves } from './repos';
import { categories } from '../data/categories';
import { legal } from '../data/legal';
import { lineUrl, projectIndexable } from './seo';
import { topics, topicUrl, topicIndexable } from './topics';

export type Entry = [path: string, lastmod: string];
const latest = (rs: { pushedAt: string }[]) => rs.reduce((a, r) => (r.pushedAt > a ? r.pushedAt : a), '');

export function sitemapGroups(): Record<string, Entry[]> {
  const newest = latest(repos);
  return {
    pages: [
      ['/', newest],
      ['/projects/', newest],
      ['/topics/', newest],
      ['/brand/', ''],
      ...['/legal/', '/legal/terms/', '/legal/privacy/', '/legal/cookies/', '/legal/accessibility/', '/legal/disclaimer/'].map(
        (p) => [p, legal.updated] as Entry,
      ),
    ],
    categories: shelves()
      .filter((s) => categories.some((c) => c.id === s.id))
      .map((s) => [lineUrl(s.id), latest(s.items)] as Entry),
    projects: repos.filter(projectIndexable).map((r) => [`/projects/${r.name}/`, r.pushedAt] as Entry),
    topics: [...topics()].filter(([t]) => topicIndexable(t)).map(([t, rs]) => [topicUrl(t), latest(rs)] as Entry),
  };
}
