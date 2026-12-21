// /projects/<slug>.md: a clean markdown copy of each project page for AI
// agents and other tools that would rather not parse HTML. Each page links to
// its copy with <link rel="alternate" type="text/markdown">.
import type { GetStaticPaths } from 'astro';
import { createMarkdownEndpoint } from '@jdevalk/astro-seo-graph';
import { repos, shelfOf, stageOf, type Repo } from '../../lib/repos';
import { SITE, notesFor, projectDescription } from '../../lib/seo';
import { topicLabel } from '../../lib/topics';

export const getStaticPaths: GetStaticPaths = () => repos.map((r) => ({ params: { slug: r.name } }));

function projectMarkdown(r: Repo): string {
  const notes = notesFor(r);
  const docs = r.homepage && !r.homepage.includes('github.com') ? r.homepage : '';
  const facts = [
    `- **Repository:** [bhubbard/${r.name}](${r.url})`,
    docs && `- **Docs:** ${docs}`,
    `- **Category:** ${shelfOf(r.name)?.title ?? 'Bench'}`,
    `- **Stage:** ${stageOf(r.name)}`,
    r.language && `- **Language:** ${r.language}`,
    r.license && r.license !== 'NOASSERTION' && `- **License:** ${r.license}`,
    r.topics.length && `- **Topics:** ${r.topics.map(topicLabel).join(', ')}`,
  ].filter(Boolean);
  return [
    `# ${r.title}`,
    r.description,
    facts.join('\n'),
    notes?.markdown ? `## Field notes\n\n${notes.markdown}` : '',
    notes?.truncated ? `The full README is on GitHub: ${r.url}#readme` : '',
  ]
    .filter(Boolean)
    .join('\n\n');
}

export const GET = createMarkdownEndpoint<Repo>({
  entries: async () => repos,
  mapper: (r, slug) =>
    r.name !== slug
      ? null
      : {
          frontmatter: {
            title: r.title,
            canonical: `${SITE}/projects/${r.name}/`,
            pubDate: r.createdAt,
            updatedDate: r.pushedAt,
            author: 'Brandon Hubbard',
            description: projectDescription(r),
            tags: r.topics,
            categories: [shelfOf(r.name)?.title ?? 'Bench'],
          },
          body: projectMarkdown(r),
        },
});
