import { describe, expect, it, vi } from 'vitest';
import { fetchRepoStats } from './fetch-repo-stats.ts';

const NOW = new Date('2026-12-01T12:00:00.000Z');

function githubResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

const pudersBody = {
  full_name: 'Liljenberg89/PuderS-kert',
  html_url: 'https://github.com/Liljenberg89/PuderS-kert',
  stargazers_count: 4,
  language: 'TypeScript',
};

describe('fetchRepoStats', () => {
  it('hämtar och mappar statistik för varje repo', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(githubResponse(pudersBody))
      .mockResolvedValueOnce(
        githubResponse({
          html_url: 'https://github.com/Liljenberg89/schema',
          stargazers_count: 0,
          language: null,
        }),
      );

    const stats = await fetchRepoStats(
      ['Liljenberg89/PuderS-kert', 'Liljenberg89/schema'],
      { fetchFn, now: () => NOW },
    );

    expect(stats).toEqual([
      {
        repo: 'Liljenberg89/PuderS-kert',
        url: 'https://github.com/Liljenberg89/PuderS-kert',
        stars: 4,
        language: 'TypeScript',
        fetchedAt: '2026-12-01T12:00:00.000Z',
      },
      {
        repo: 'Liljenberg89/schema',
        url: 'https://github.com/Liljenberg89/schema',
        stars: 0,
        language: null,
        fetchedAt: '2026-12-01T12:00:00.000Z',
      },
    ]);
    expect(fetchFn).toHaveBeenCalledWith(
      'https://api.github.com/repos/Liljenberg89/PuderS-kert',
      expect.anything(),
    );
  });

  it('skickar token som Authorization-header när den finns', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(githubResponse(pudersBody));

    await fetchRepoStats(['Liljenberg89/PuderS-kert'], {
      fetchFn,
      token: 'secret-token',
      now: () => NOW,
    });

    const headers = new Headers(fetchFn.mock.calls[0]?.[1]?.headers);
    expect(headers.get('Authorization')).toBe('Bearer secret-token');
  });

  it('skickar ingen Authorization-header utan token', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(githubResponse(pudersBody));

    await fetchRepoStats(['Liljenberg89/PuderS-kert'], {
      fetchFn,
      now: () => NOW,
    });

    const headers = new Headers(fetchFn.mock.calls[0]?.[1]?.headers);
    expect(headers.has('Authorization')).toBe(false);
  });

  it.each([
    [404, /Liljenberg89\/gone.*not found or private/],
    [403, /Liljenberg89\/gone.*rate limit or access denied \(HTTP 403\)/],
    [429, /Liljenberg89\/gone.*rate limit or access denied \(HTTP 429\)/],
    [500, /Liljenberg89\/gone.*HTTP 500/],
  ])('kastar ett fel som nämner repot vid HTTP %i', async (status, message) => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(githubResponse({ message: 'nope' }, status));

    await expect(
      fetchRepoStats(['Liljenberg89/gone'], { fetchFn, now: () => NOW }),
    ).rejects.toThrow(message);
  });

  it('kastar ett fel som nämner repot vid nätverksfel', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockRejectedValue(new TypeError('fetch failed'));

    await expect(
      fetchRepoStats(['Liljenberg89/PuderS-kert'], { fetchFn, now: () => NOW }),
    ).rejects.toThrow(/Liljenberg89\/PuderS-kert.*network error.*fetch failed/);
  });

  it('kastar ett fel som nämner repot vid ogiltigt svar', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(githubResponse({ html_url: 'not-a-url' }));

    await expect(
      fetchRepoStats(['Liljenberg89/PuderS-kert'], { fetchFn, now: () => NOW }),
    ).rejects.toThrow(/Liljenberg89\/PuderS-kert.*unexpected response/);
  });

  it('kastar ett fel som nämner repot när svaret inte är JSON', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response('<html>oops</html>', { status: 200 }));

    await expect(
      fetchRepoStats(['Liljenberg89/PuderS-kert'], { fetchFn, now: () => NOW }),
    ).rejects.toThrow(/Liljenberg89\/PuderS-kert.*not JSON/);
  });

  it('avvisar en html_url som inte pekar på github.com', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        githubResponse({ ...pudersBody, html_url: 'javascript:alert(1)' }),
      );

    await expect(
      fetchRepoStats(['Liljenberg89/PuderS-kert'], { fetchFn, now: () => NOW }),
    ).rejects.toThrow(/unexpected response.*html_url/);
  });

  it('skickar en timeout-signal med varje anrop', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(githubResponse(pudersBody));

    await fetchRepoStats(['Liljenberg89/PuderS-kert'], {
      fetchFn,
      now: () => NOW,
    });

    expect(fetchFn.mock.calls[0]?.[1]?.signal).toBeInstanceOf(AbortSignal);
  });

  it('tar aldrig med token i felmeddelandet', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(githubResponse({ message: 'Bad credentials' }, 401));

    const error = await fetchRepoStats(['Liljenberg89/PuderS-kert'], {
      fetchFn,
      token: 'secret-token',
      now: () => NOW,
    }).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(Error);
    expect(String(error)).not.toContain('secret-token');
  });

  it('kastar ett fel för ett ogiltigt reponamn utan att anropa GitHub', async () => {
    const fetchFn = vi.fn<typeof fetch>();

    await expect(
      fetchRepoStats(['../evil'], { fetchFn, now: () => NOW }),
    ).rejects.toThrow(/Invalid repo name/);
    expect(fetchFn).not.toHaveBeenCalled();
  });
});
