import { describe, expect, it } from 'vitest';
import { content } from './content';
import { projects } from './projects';
import { attachRepoStats, repoStatsSchema, type RepoStat } from './repo-stats';
import type { Project } from './schema';

function stat(overrides: Partial<RepoStat> = {}): RepoStat {
  return {
    repo: 'ada/project',
    url: 'https://github.com/ada/project',
    stars: 3,
    language: 'TypeScript',
    fetchedAt: '2026-12-01T00:00:00.000Z',
    ...overrides,
  };
}

function project(overrides: Partial<Project> = {}): Project {
  return {
    title: 'Project',
    description: 'A project.',
    tech: ['React'],
    repo: 'ada/project',
    ...overrides,
  };
}

describe('repoStatsSchema', () => {
  it('godkänner giltiga poster, även med language null', () => {
    const result = repoStatsSchema.safeParse([
      stat(),
      stat({ repo: 'ada/other', language: null }),
    ]);
    expect(result.success).toBe(true);
  });

  it('avvisar en ogiltig url', () => {
    expect(
      repoStatsSchema.safeParse([stat({ url: 'inte-en-url' })]).success,
    ).toBe(false);
  });

  it.each([
    'javascript:alert(1)',
    'http://github.com/ada/project',
    'https://evil.example/ada/project',
    'https://github.com.evil.example/ada/project',
  ])('avvisar url som inte är https://github.com: %s', (url) => {
    expect(repoStatsSchema.safeParse([stat({ url })]).success).toBe(false);
  });

  it('avvisar negativt eller icke-heltal antal stjärnor', () => {
    expect(repoStatsSchema.safeParse([stat({ stars: -1 })]).success).toBe(
      false,
    );
    expect(repoStatsSchema.safeParse([stat({ stars: 1.5 })]).success).toBe(
      false,
    );
  });

  it('avvisar ett fetchedAt som inte är ett ISO-datum', () => {
    expect(
      repoStatsSchema.safeParse([stat({ fetchedAt: 'igår' })]).success,
    ).toBe(false);
  });

  it('avvisar ett repo som inte har formen owner/name', () => {
    expect(
      repoStatsSchema.safeParse([stat({ repo: 'bara-namn' })]).success,
    ).toBe(false);
  });
});

describe('attachRepoStats', () => {
  it('kopplar statistik till projekt med repo', () => {
    const [result] = attachRepoStats([project()], [stat()]);
    expect(result?.stats).toEqual(stat());
  });

  it('ger inga stats till projekt utan repo', () => {
    const withoutRepo = project({
      repo: undefined,
      screenshot: { src: 'shot.png', alt: 'Start page' },
    });
    const [result] = attachRepoStats([withoutRepo], []);
    expect(result?.stats).toBeUndefined();
  });

  it('misslyckas och nämner repot när statistik saknas', () => {
    expect(() =>
      attachRepoStats([project({ repo: 'ada/saknas' })], [stat()]),
    ).toThrow(/ada\/saknas/);
  });
});

describe('incheckad repo-stats.json', () => {
  it('har statistik för alla projekt med repo', () => {
    const withRepo = content.projects.filter((p) => p.repo !== undefined);
    expect(projects).toHaveLength(content.projects.length);
    for (const p of projects) {
      if (p.repo !== undefined) expect(p.stats?.repo).toBe(p.repo);
    }
    expect(withRepo.length).toBeGreaterThan(0);
  });
});
