// Writes src/content/repo-stats.json from the GitHub API.
// Run with `npm run fetch:repos`. In CI, GITHUB_TOKEN raises the rate limit.
// Any failure throws, so the process exits non-zero and the build stops.
import { writeFile } from 'node:fs/promises';
import { content } from '../src/content/content.ts';
import { repoStatsSchema } from '../src/content/repo-stats.ts';
import { fetchRepoStats } from './fetch-repo-stats.ts';

const repos = content.projects.flatMap((project) =>
  project.repo === undefined ? [] : [project.repo],
);

const stats = repoStatsSchema.parse(
  await fetchRepoStats(repos, { token: process.env.GITHUB_TOKEN }),
);

const target = new URL('../src/content/repo-stats.json', import.meta.url);
await writeFile(target, `${JSON.stringify(stats, null, 2)}\n`);

console.log(`Wrote stats for ${stats.length} repos to repo-stats.json.`);
