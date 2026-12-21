// Fetch each repo's README into src/data/readmes/<name>.md so project pages
// can show real field notes. Uses raw.githubusercontent.com, which is not
// subject to the 60 req/h anonymous API limit.
// Usage: npm run sync:readmes   (run after npm run sync)
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const USER = 'bhubbard';
const NAMES = ['README.md', 'readme.md', 'Readme.md', 'README.MD', 'README'];
const out = new URL('../src/data/readmes/', import.meta.url);
await mkdir(out, { recursive: true });

const repos = JSON.parse(await readFile(new URL('../src/data/repos.json', import.meta.url), 'utf8'));
let got = 0;
const missing = [];

async function fetchOne(name) {
  for (const file of NAMES) {
    const res = await fetch(`https://raw.githubusercontent.com/${USER}/${name}/HEAD/${file}`);
    if (res.ok) return res.text();
  }
  return null;
}

// Small worker pool so we are polite but not slow.
const queue = repos.map((r) => r.name);
await Promise.all(
  Array.from({ length: 6 }, async () => {
    while (queue.length) {
      const name = queue.shift();
      const text = await fetchOne(name);
      if (text) {
        await writeFile(new URL(`${name}.md`, out), text);
        got++;
      } else missing.push(name);
    }
  }),
);

console.log(`Wrote ${got} READMEs.${missing.length ? ` No README: ${missing.sort((a, b) => a.localeCompare(b)).join(', ')}` : ''}`);
