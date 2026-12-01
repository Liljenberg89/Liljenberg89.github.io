// Fetches stars and language for each project repo from the GitHub REST API.
// Pure apart from the injected `fetchFn`, so it can be tested without network.
import { z } from 'zod';
import { githubUrlSchema, type RepoStat } from '../src/content/repo-stats.ts';
import { repoNameSchema } from '../src/content/schema.ts';

const TIMEOUT_MS = 10_000;

const githubRepoSchema = z.object({
  html_url: githubUrlSchema,
  stargazers_count: z.number().int().nonnegative(),
  language: z.string().min(1).nullable(),
});

export interface FetchRepoStatsOptions {
  fetchFn?: typeof fetch;
  /** GitHub token. Sent as a header only, never included in errors or logs. */
  token?: string | undefined;
  now?: () => Date;
}

export async function fetchRepoStats(
  repos: readonly string[],
  {
    fetchFn = fetch,
    token,
    now = () => new Date(),
  }: FetchRepoStatsOptions = {},
): Promise<RepoStat[]> {
  const fetchedAt = now().toISOString();
  const stats: RepoStat[] = [];
  for (const repo of repos) {
    stats.push(await fetchOne(repo, fetchFn, token, fetchedAt));
  }
  return stats;
}

async function fetchOne(
  repo: string,
  fetchFn: typeof fetch,
  token: string | undefined,
  fetchedAt: string,
): Promise<RepoStat> {
  if (!repoNameSchema.safeParse(repo).success) {
    throw new Error(`Invalid repo name "${repo}": expected owner/name`);
  }

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'portfolio-build',
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetchFn(`https://api.github.com/repos/${repo}`, {
      headers,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`Could not fetch ${repo}: network error (${reason})`);
  }

  if (!response.ok) throw new Error(httpErrorMessage(repo, response.status));

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new Error(
      `Could not fetch ${repo}: unexpected response from GitHub (not JSON)`,
    );
  }

  const parsed = githubRepoSchema.safeParse(body);
  if (!parsed.success) {
    throw new Error(
      `Could not fetch ${repo}: unexpected response from GitHub (${parsed.error.issues
        .map((issue) => issue.path.join('.'))
        .join(', ')})`,
    );
  }

  return {
    repo,
    url: parsed.data.html_url,
    stars: parsed.data.stargazers_count,
    language: parsed.data.language,
    fetchedAt,
  };
}

function httpErrorMessage(repo: string, status: number): string {
  if (status === 404) {
    return `Could not fetch ${repo}: not found or private (HTTP 404)`;
  }
  if (status === 403 || status === 429) {
    return `Could not fetch ${repo}: rate limit or access denied (HTTP ${status})`;
  }
  return `Could not fetch ${repo}: HTTP ${status}`;
}
