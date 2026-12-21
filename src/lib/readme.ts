// Turn a repo's README (fetched by `npm run sync:readmes`) into clean field
// notes for its lab page: no badges or images, no boilerplate sections,
// headings shifted under the page outline, relative links pointed at GitHub,
// and cut at a section boundary so the page stays a summary, not a mirror.
import { Marked, type Token, type Tokens } from 'marked';

const files = import.meta.glob('../data/readmes/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const raw = new Map(Object.entries(files).map(([p, s]) => [p.split('/').pop()!.replace(/\.md$/, ''), s]));

const BOILERPLATE =
  /^(licen[cs]e|contributing|contributors?|code of conduct|security|table of contents|contents|toc|acknowledg|credits|support|star history|sponsors?|badges|author|maintainers?|changelog|citation)/i;
const SOFT_LIMIT = 650; // words: stop at the next heading after this
const HARD_LIMIT = 1100; // words: stop regardless

const strip = (s: string) =>
  s
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]|\u{FE0F}|\u{200D}/gu, '')
    .replace(/\s+/g, ' ')
    .trim();

/** Plain text of a token tree, images excluded. */
function textOf(t: Token): string {
  if (t.type === 'image' || t.type === 'html') return '';
  if (t.type === 'code') return '';
  const kids = (t as { tokens?: Token[] }).tokens;
  const items = (t as { items?: Token[] }).items;
  // Inline children join tight ("[rea](url)." -> "rea."); block children get a space.
  const sep = t.type === 'blockquote' || t.type === 'list_item' ? ' ' : '';
  if (kids) return kids.map(textOf).join(sep);
  if (items) return items.map(textOf).join(' ');
  if (t.type === 'table') {
    const tt = t as Tokens.Table;
    return [...tt.header, ...tt.rows.flat()].map((c) => c.tokens.map(textOf).join(' ')).join(' ');
  }
  return (t as { text?: string }).text ?? '';
}
const words = (s: string) => (strip(s).match(/[A-Za-z0-9][\w'’.-]*/g) ?? []).length;

export interface Notes {
  html: string;
  words: number; // prose words shown on the page
  lead: string; // first real paragraph, for meta descriptions
  truncated: boolean;
  /** The same kept sections as markdown, for the page's .md copy. */
  markdown: string;
}

export function readmeNotes(repo: string, githubUrl: string, description = ''): Notes | null {
  const src = raw.get(repo);
  if (!src) return null;

  const blob = `${githubUrl}/blob/HEAD/`;
  const md = new Marked({ gfm: true });
  // Applied by hand below: marked only runs walkTokens inside parse(), and we
  // lex and parse separately so we can trim the token list in between.
  const fix = (t: Token) => {
    if (t.type === 'heading') (t as Tokens.Heading).depth = Math.min(6, Math.max(3, (t as Tokens.Heading).depth + 1));
    if (t.type === 'link') {
      const l = t as Tokens.Link;
      if (l.href.startsWith('#')) l.href = `${githubUrl}#readme`;
      else if (!/^[a-z]+:|^\/\//i.test(l.href)) l.href = blob + l.href.replace(/^\.?\//, '');
    }
  };
  md.use({
    renderer: {
      image: () => '',
      html: () => '',
      code({ text, lang }) {
        const safe = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        return `<pre class="code"${lang ? ` data-lang="${lang.replace(/[^\w+-]/g, '')}"` : ''}><code>${safe}</code></pre>`;
      },
      table(t) {
        // Wrap tables so they scroll on phones instead of breaking the layout.
        const head = t.header.map((c) => `<th>${this.parser.parseInline(c.tokens)}</th>`).join('');
        const body = t.rows.map((r) => `<tr>${r.map((c) => `<td>${this.parser.parseInline(c.tokens)}</td>`).join('')}</tr>`).join('');
        return `<div class="tbl"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
      },
    },
  });

  const tokens = md.lexer(src);
  const kept: Token[] = [];
  let count = 0;
  let lead = '';
  let skipDepth = 0; // inside a boilerplate section of this depth
  let truncated = false;

  for (const t of tokens) {
    if (t.type === 'heading') {
      const h = t as Tokens.Heading;
      if (!kept.length && h.depth === 1) continue; // the README's title; the page has its own h1
      if (skipDepth && h.depth > skipDepth) continue;
      skipDepth = 0;
      if (BOILERPLATE.test(strip(h.text))) {
        skipDepth = h.depth;
        continue;
      }
      if (count >= SOFT_LIMIT) {
        truncated = true;
        break;
      }
    } else if (skipDepth) continue;

    if (t.type === 'space' || t.type === 'hr' || t.type === 'html') continue;
    const text = strip(textOf(t));
    // Badge rows and image-only paragraphs vanish once images are dropped.
    if (t.type === 'paragraph' && !text) continue;
    if (t.type === 'blockquote' && !text) continue;
    if (!lead && (t.type === 'paragraph' || t.type === 'blockquote') && words(text) >= 8) lead = text;
    // The page already leads with the repo description; don't say it twice.
    const norm = (x: string) =>
      x
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
    if (description && !kept.some((k) => k.type !== 'heading') && norm(text) && norm(description).startsWith(norm(text).slice(0, 60)))
      continue;
    count += words(text);
    kept.push(t);
    if (count >= HARD_LIMIT) {
      truncated = true;
      break;
    }
  }

  if (!kept.length) return null;
  // Drop a trailing heading with nothing under it.
  while (kept.length && kept[kept.length - 1].type === 'heading') kept.pop();
  const markdown = kept
    .map((t) => t.raw.trim())
    .join('\n\n')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '') // images
    .replace(/<[^>]+>/g, '') // inline HTML
    .replace(/\]\((?![a-z]+:|\/\/|#)\.?\/?([^)]+)\)/gi, `](${blob}$1)`) // relative links → GitHub
    .replace(/\]\(#[^)]*\)/g, `](${githubUrl}#readme)`)
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  void md.walkTokens(kept, fix);
  const html = md.parser(kept as Token[] as never);
  return { html, words: count, lead, truncated, markdown };
}

/** Trim to at most `max` chars, preferring a sentence end, then a word end. */
export function clip(s: string, max: number): string {
  s = strip(s.replace(/\*\*|__|`/g, ''));
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const sentence = cut.lastIndexOf('. ');
  if (sentence > max * 0.55) return cut.slice(0, sentence + 1);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:\s–—-]+$/, '') + '…';
}

export const plain = strip;
