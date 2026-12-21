import raw from '../data/repos.json';
import { names } from '../data/names';
import { categories, BENCH, featured, stages, type Category } from '../data/categories';
import { byRank, isPick as pick } from './rank';

export interface Repo {
  name: string;
  /** Human display name from src/data/names.ts; falls back to the slug. */
  title: string;
  description: string;
  language: string | null;
  topics: string[];
  stars: number;
  pushedAt: string;
  createdAt: string;
  homepage: string;
  url: string;
  license: string | null;
}

export const repos: Repo[] = (raw as Omit<Repo, 'title'>[]).map((r) => ({ ...r, title: names[r.name] ?? r.name }));
const byName = new Map(repos.map((r) => [r.name, r]));

export interface Shelf extends Category {
  index: number;
  items: Repo[];
}

/** Categories with their repos resolved; unlisted repos go to the bench shelf. */
export function shelves(): Shelf[] {
  const placed = new Set<string>();
  const out: Shelf[] = categories.map((c, i) => {
    const items = c.repos
      .map((n) => byName.get(n))
      .filter((r): r is Repo => !!r)
      .sort(byRank);
    items.forEach((r) => placed.add(r.name));
    return { ...c, index: i + 1, items };
  });
  const rest = repos.filter((r) => !placed.has(r.name));
  if (rest.length) out.push({ ...BENCH, index: out.length + 1, items: rest.sort(byRank) });
  return out;
}

export const shelfOf = (name: string) => shelves().find((s) => s.items.some((r) => r.name === name));
export const getRepo = (name: string) => byName.get(name);
export const isFeatured = (name: string) => featured.includes(name);
/** One of the top-scored projects (see src/lib/rank.ts). */
export const isPick = (r: Repo) => pick(r, repos);
export const stageOf = (name: string) => stages[name] ?? 'In the lab';

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export const languageCount = () => new Set(repos.map((r) => r.language).filter(Boolean)).size;

export const pad = (n: number) => String(n).padStart(2, '0');
