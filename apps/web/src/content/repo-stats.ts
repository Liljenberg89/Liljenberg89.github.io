import { z } from 'zod';
import { repoNameSchema, type Project } from './schema.ts';

// Imported by Node scripts (T7): keep `.ts` imports and no `import.meta.env`.

/** Only https://github.com/... links, so the value is always safe as an href. */
export const githubUrlSchema = z.url({
  protocol: /^https$/,
  hostname: /^github\.com$/,
});

export const repoStatSchema = z.object({
  repo: repoNameSchema,
  url: githubUrlSchema,
  stars: z.number().int().nonnegative(),
  language: z.string().min(1).nullable(),
  fetchedAt: z.iso.datetime(),
});

export const repoStatsSchema = z.array(repoStatSchema);

export type RepoStat = z.infer<typeof repoStatSchema>;
export type ProjectWithStats = Project & { stats?: RepoStat };

/** Attaches stats to every project with `repo`. Throws if any are missing. */
export function attachRepoStats(
  projects: readonly Project[],
  stats: readonly RepoStat[],
): ProjectWithStats[] {
  return projects.map((project) => {
    if (project.repo === undefined) return { ...project };
    const match = stats.find((stat) => stat.repo === project.repo);
    if (match === undefined) {
      throw new Error(
        `RepoStats missing for ${project.repo}. Run \`npm run fetch:repos\`.`,
      );
    }
    return { ...project, stats: match };
  });
}
