// Orders projects so the strongest work comes first.
//
//   score = 45% wow + 30% use + 25% readiness, out of 100
//
// wow and use are editorial ratings in src/data/picks.ts. Readiness is
// measured: how much the README documents, plus a docs site or a release.
import { ratings } from '../data/picks';
import { featured, stages } from '../data/categories';

interface Rankable {
  name: string;
  homepage: string | null;
}

const readmes = import.meta.glob<string>('../data/readmes/*.md', { query: '?raw', import: 'default', eager: true });
const words = (name: string) => readmes[`../data/readmes/${name}.md`]?.split(/\s+/).filter(Boolean).length ?? 0;

/** 1–5 from README depth, with a bump for a docs site or a tagged stage. */
export function readiness(r: Rankable): number {
  const w = words(r.name);
  let s = w >= 1000 ? 5 : w >= 700 ? 4 : w >= 400 ? 3 : w >= 150 ? 2 : 1;
  if (r.homepage && !r.homepage.includes('github.com')) s += 0.5;
  if (stages[r.name]) s += 0.5;
  return Math.min(5, s);
}

const cache = new Map<string, number>();
export function score(r: Rankable): number {
  let s = cache.get(r.name);
  if (s === undefined) {
    const { wow, use } = ratings[r.name] ?? { wow: 2, use: 2 };
    s = Math.round((100 * (0.45 * wow + 0.3 * use + 0.25 * readiness(r))) / 5);
    cache.set(r.name, s);
  }
  return s;
}

/** Featured first, then by score, then alphabetically. */
export const byRank = <T extends Rankable>(a: T, b: T) =>
  Number(featured.includes(b.name)) - Number(featured.includes(a.name)) || score(b) - score(a) || a.name.localeCompare(b.name);

/** How many projects carry the Pick mark. */
const PICK_COUNT = 18;
let pickSet: Set<string> | undefined;
export function isPick(r: Rankable, all: Rankable[]): boolean {
  pickSet ??= new Set(
    [...all]
      .sort(byRank)
      .slice(0, PICK_COUNT)
      .map((x) => x.name),
  );
  return pickSet.has(r.name);
}

/** The projects with a written reason, best first: the home page's Lab picks. */
export const labPicks = <T extends Rankable>(all: T[], n = 6) =>
  all
    .filter((r) => ratings[r.name]?.note && !featured.includes(r.name))
    .sort(byRank)
    .slice(0, n);

export const pickNote = (name: string) => ratings[name]?.note;
