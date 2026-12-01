import { content } from './content.ts';
import repoStatsJson from './repo-stats.json';
import { attachRepoStats, repoStatsSchema } from './repo-stats.ts';

// Parsed when the module loads, so invalid or missing stats stop the build.
export const projects = attachRepoStats(
  content.projects,
  repoStatsSchema.parse(repoStatsJson),
);
