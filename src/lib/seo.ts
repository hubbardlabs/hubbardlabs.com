// Titles, descriptions, indexing rules and structured data, in one place so
// every page follows the same pattern.
import { taglines } from '../data/names';
import { readmeNotes, clip, plain, type Notes } from './readme';
import { shelfOf, isFeatured, type Repo } from './repos';
import { categories } from '../data/categories';

export const SITE = 'https://hubbardlabs.com';
export const ORG_ID = `${SITE}/#org`;
export const PERSON_ID = `${SITE}/#brandon`;
const BRAND = ' | Hubbard Labs';
const TITLE_MAX = 60;
const TITLE_MIN = 30;
const MIN_WORDS = 150; // pages with less real content than this are noindexed

/** Short label for a line in titles: "Video, audio & generative media" stays as is. */
export const lineUrl = (id: string) => `/categories/${id}/`;
export const isLine = (id: string) => categories.some((c) => c.id === id);

const cache = new Map<string, Notes | null>();
export function notesFor(r: Repo): Notes | null {
  if (!cache.has(r.name)) cache.set(r.name, readmeNotes(r.name, r.url, r.description));
  return cache.get(r.name)!;
}

const HYPE =
  /^(?:(?:a|an|the|ultra[- ]?fast|blazing(?:ly)?[- ]?fast|lightning[- ]?fast|high[- ]performance|highly[- ]optimi[sz]ed|advanced|unified|modern|powerful|robust|memory[- ]safe|zero[- ]dependency|production[- ]ready|next[- ]gen(?:eration)?|state[- ]of[- ]the[- ]art|comprehensive|lightweight|minimal|simple|fast|native),?\s+)+/i;
const DANGLING = /^(?:a|an|the|and|or|for|of|in|on|with|to|by|from|via|into|as|that|which|its|their|plus|&)$/i;

/** First clause of a description, minus hype adjectives. */
function phrase(s: string, name: string): string {
  let p = plain(s.replace(/\*\*|__|`/g, ''));
  p = p.replace(new RegExp(`^${name.replace(/[-]/g, '[- ]?')}\\s*(?:\\(.*?\\)\\s*)?(?:is|are|:|-|–|—)?\\s*`, 'i'), '');
  p = p.split(/\s[—–-]\s|:\s|\.\s|;\s|\s\(|,\s(?=(?:with|which|that|and|plus|built|written|using|powered)\b)/)[0];
  return p
    .replace(HYPE, '')
    .replace(/[.,;:]+$/, '')
    .trim();
}

const BOUNDARY = /^(?:and|or|for|of|in|on|with|to|by|from|via|into|as|that|which|using|plus|&)$/i;

/** Cut a phrase to `room` chars at a word that can end a title. If the cut
 *  lands mid-clause, back up to the last comma or joining word so the title
 *  ends on a whole idea ("particle simulation engine", not "...and physics"). */
function cut(p: string, room: number): string {
  const all = p.split(' ');
  const w = [...all];
  while (w.length && w.join(' ').length > room) w.pop();
  const next = all[w.length];
  const clean = !next || BOUNDARY.test(next) || (w[w.length - 1] ?? '').endsWith(',');
  if (!clean) {
    for (let i = w.length - 1; i >= 3; i--) {
      if (BOUNDARY.test(w[i]) || w[i - 1].endsWith(',')) {
        w.length = i;
        break;
      }
    }
  }
  while (w.length && (DANGLING.test(w[w.length - 1]) || /(?:[-/]|['’]s?)$/.test(w[w.length - 1]))) w.pop();
  return w.join(' ').replace(/,$/, '');
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "name: what it does | Hubbard Labs" within 60 chars; drops the brand
 *  suffix (Google adds the site name anyway) before it cuts the phrase. */
export function projectTitle(r: Repo): string {
  const shelf = shelfOf(r.name);
  // A display name already says what the project is ("Cloudflare D1 for WordPress").
  if (r.title !== r.name) {
    const plainTitle = r.title + BRAND;
    if (plainTitle.length >= TITLE_MIN) return plainTitle.length <= TITLE_MAX + 5 ? plainTitle : r.title;
    // Too short to tell searchers much ("zev | Hubbard Labs"): add what it does.
    const tag = taglines[r.name];
    if (tag) return `${r.title}: ${tag}${BRAND}`;
    const c = cut(phrase(r.description, r.name), TITLE_MAX - r.title.length - 2 - BRAND.length);
    return c.split(' ').length >= 2 ? `${r.title}: ${cap(c)}${BRAND}` : plainTitle;
  }
  const sources = [r.description, notesFor(r)?.lead ?? ''];
  for (const s of sources) {
    const p = phrase(s, r.name);
    if (p.split(' ').length < 2) continue;
    const head = `${r.name}: `;
    if ((head + p + BRAND).length <= TITLE_MAX) return head + cap(p) + BRAND;
    if ((head + p).length <= TITLE_MAX + 5) return head + cap(p);
    const c = cut(p, TITLE_MAX + 5 - head.length);
    if (c.split(' ').length >= 3) return head + cap(c);
  }
  return shelf && shelf.id !== 'bench' ? `${r.name}: ${shelf.title}${BRAND}`.slice(0, 80) : `${r.name}${BRAND}`;
}

/** 70–160 character description, built from the repo description and README. */
export function projectDescription(r: Repo): string {
  const shelf = shelfOf(r.name);
  const parts = [plain(r.description)];
  const lead = notesFor(r)?.lead;
  if (lead && !parts[0].toLowerCase().startsWith(lead.slice(0, 30).toLowerCase())) parts.push(lead);
  let d = parts.filter(Boolean).join(parts[0] && !/[.!?]$/.test(parts[0]) ? '. ' : ' ');
  if (d.length < 70) {
    const lang = r.language ? `${r.language} ` : '';
    const where = !shelf || shelf.id === 'bench' ? 'fresh off the bench at Hubbard Labs' : `on the ${shelf.title} line at Hubbard Labs`;
    d = `${d ? d.replace(/[.]?$/, '. ') : `${r.title}: `}An open-source ${lang}experiment, ${where}.`;
  }
  return clip(d, 160);
}

export const projectIndexable = (r: Repo) => isFeatured(r.name) || (notesFor(r)?.words ?? 0) >= MIN_WORDS;

const spdx = (id: string | null) => (id && id !== 'NOASSERTION' ? `https://spdx.org/licenses/${id}.html` : undefined);

export const breadcrumbs = (items: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  '@id': `${SITE}${items[items.length - 1][1]}#breadcrumb`,
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })),
});

export function projectLd(r: Repo, description: string, image: string) {
  const shelf = shelfOf(r.name);
  const path = `/projects/${r.name}/`;
  return [
    {
      '@type': 'SoftwareSourceCode',
      '@id': `${SITE}${path}#code`,
      name: r.title,
      alternateName: r.title !== r.name ? r.name : undefined,
      description,
      url: SITE + path,
      codeRepository: r.url,
      programmingLanguage: r.language ?? undefined,
      license: spdx(r.license),
      keywords: r.topics.length ? r.topics.join(', ') : undefined,
      dateCreated: r.createdAt,
      dateModified: r.pushedAt,
      image: SITE + image,
      mainEntityOfPage: { '@id': `${SITE}${path}#webpage` },
      author: { '@id': PERSON_ID },
      publisher: { '@id': ORG_ID },
      ...(r.homepage && !r.homepage.includes('github.com') ? { sameAs: [r.homepage] } : {}),
    },
    breadcrumbs([
      ['Hubbard Labs', '/'],
      ['Projects', '/projects/'],
      ...(shelf && isLine(shelf.id) ? [[shelf.title, lineUrl(shelf.id)] as [string, string]] : []),
      [r.title, path],
    ]),
  ];
}

const KNOWS = [
  'Rust',
  'On-device AI',
  'Apple Silicon',
  'Cloudflare Workers',
  'Astro',
  'WordPress',
  'Generative media',
  'Game systems',
  'Web performance',
  'SEO',
];

/** Site-wide entities, emitted on every page. */
export const siteGraph = [
  {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: 'Hubbard Labs',
    url: `${SITE}/`,
    logo: { '@type': 'ImageObject', url: `${SITE}/brand/hl-mark-512.png`, width: 512, height: 512 },
    description:
      "Brandon Hubbard's engineering studio: open-source Rust ports, on-device AI, Cloudflare edge tools, and Astro and WordPress plugins.",
    founder: { '@id': PERSON_ID },
    publishingPrinciples: `${SITE}/legal/disclaimer/`,
    knowsAbout: KNOWS,
    sameAs: ['https://github.com/hubbardlabs'],
  },
  {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: 'Brandon Hubbard',
    url: 'https://brandonhubbard.com/',
    sameAs: [
      'https://github.com/bhubbard',
      'https://hubbardlabs.com/',
      'https://docs.hubbardlabs.com/',
      'https://www.linkedin.com/in/brandonhubbard/',
    ],
    knowsAbout: KNOWS,
  },
  {
    '@type': 'WebSite',
    '@id': `${SITE}/#website`,
    url: `${SITE}/`,
    name: 'Hubbard Labs',
    publisher: { '@id': ORG_ID },
    copyrightHolder: { '@id': ORG_ID },
    copyrightYear: new Date().getFullYear(),
    inLanguage: 'en',
    // The home page index filters projects from ?q=…
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${SITE}/?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  },
];
