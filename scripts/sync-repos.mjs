// Refresh src/data/repos.json from GitHub's public API.
// Usage: npm run sync   (set GITHUB_TOKEN to avoid the 60 req/h anonymous limit)
import { writeFile } from 'node:fs/promises';

const USER = 'bhubbard';
const SKIP = new Set(['.github', 'bhubbard', 'bhubbard.github.io']);
const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'hubbardlabs-sync' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

const all = [];
for (let page = 1; ; page++) {
  const res = await fetch(`https://api.github.com/users/${USER}/repos?per_page=100&page=${page}&sort=pushed`, { headers });
  if (!res.ok) throw new Error(`GitHub API ${res.status}: ${await res.text()}`);
  const batch = await res.json();
  all.push(...batch);
  if (batch.length < 100) break;
}

const repos = all
  .filter((r) => !r.fork && !r.archived && !r.private && !SKIP.has(r.name))
  .map((r) => ({
    name: r.name,
    description: r.description ?? '',
    language: r.language,
    topics: r.topics ?? [],
    stars: r.stargazers_count,
    pushedAt: r.pushed_at,
    createdAt: r.created_at,
    homepage: r.homepage ?? '',
    url: r.html_url,
    license: r.license?.spdx_id ?? null,
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

await writeFile(new URL('../src/data/repos.json', import.meta.url), JSON.stringify(repos, null, 1) + '\n');
console.log(`Wrote ${repos.length} repos. New ones land on the "Fresh off the bench" shelf until you add them to src/data/categories.ts.`);
