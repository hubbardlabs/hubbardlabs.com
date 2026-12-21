// feed.xml: new projects, newest first, with each project's full field notes.
import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { repos, shelfOf } from '../lib/repos';
import { notesFor, projectDescription } from '../lib/seo';

export function GET(context: APIContext) {
  const items = [...repos]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 50)
    .map((r) => {
      const notes = notesFor(r);
      return {
        title: r.title,
        link: `/projects/${r.name}/`,
        pubDate: new Date(r.createdAt),
        description: projectDescription(r),
        categories: [shelfOf(r.name)?.title ?? 'Bench', ...r.topics],
        content: `<p>${r.description}</p>${notes?.html ?? ''}<p><a href="${r.url}">bhubbard/${r.name} on GitHub</a></p>`,
      };
    });
  return rss({
    title: 'Hubbard Labs: new projects',
    description: "New experiments from Brandon Hubbard's engineering studio: Rust ports, on-device AI, edge tools and plugins.",
    site: context.site!,
    items,
    customData: '<language>en</language>',
    trailingSlash: true,
  });
}
