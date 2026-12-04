import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ProjectWithStats, RepoStat } from '../../../content/repo-stats';
import { ProjectList } from './ProjectList';

const alphaStats: RepoStat = {
  repo: 'ada/alpha',
  url: 'https://github.com/ada/alpha',
  stars: 12,
  language: 'TypeScript',
  fetchedAt: '2026-12-01T00:00:00.000Z',
};

function project(overrides: Partial<ProjectWithStats> = {}): ProjectWithStats {
  return {
    title: 'Alpha',
    description: 'The alpha project.',
    tech: ['React', 'TypeScript'],
    repo: 'ada/alpha',
    stats: alphaStats,
    ...overrides,
  };
}

const withoutRepo = project({
  title: 'Beta',
  repo: undefined,
  stats: undefined,
  demoUrl: 'https://beta.example.com',
  screenshot: { src: 'img/beta.png', alt: 'Beta start page' },
});

function renderList(projects: ProjectWithStats[]) {
  render(<ProjectList projects={projects} assetBase="/base/" />);
}

function card(title: string) {
  const heading = screen.getByRole('heading', { name: title });
  const article = heading.closest('article');
  if (!article) throw new Error(`Inget kort för ${title}`);
  return within(article);
}

describe('ProjectList', () => {
  it('visar titel, beskrivning och tekniktaggar', () => {
    renderList([project()]);
    const alpha = card('Alpha');
    expect(alpha.getByText('The alpha project.')).toBeInTheDocument();
    const tags = alpha.getByRole('list', { name: 'Technologies' });
    expect(
      within(tags)
        .getAllByRole('listitem')
        .map((li) => li.textContent),
    ).toEqual(['React', 'TypeScript']);
  });

  it('visar stjärnor, språk och kodlänk när repo finns', () => {
    renderList([project()]);
    const alpha = card('Alpha');
    expect(alpha.getByText('12 stars')).toBeInTheDocument();
    expect(
      alpha.getByText('TypeScript', { selector: '.project-language' }),
    ).toBeInTheDocument();
    expect(alpha.getByRole('link', { name: /code/i })).toHaveAttribute(
      'href',
      'https://github.com/ada/alpha',
    );
  });

  it('skriver "1 star" i singular', () => {
    renderList([project({ stats: { ...alphaStats, stars: 1 } })]);
    expect(card('Alpha').getByText('1 star')).toBeInTheDocument();
  });

  it('döljer stjärnor när repot har 0 men visar språket', () => {
    renderList([project({ stats: { ...alphaStats, stars: 0 } })]);
    const alpha = card('Alpha');
    expect(alpha.queryByText(/stars?$/)).not.toBeInTheDocument();
    expect(
      alpha.getByText('TypeScript', { selector: '.project-language' }),
    ).toBeInTheDocument();
  });

  it('visar ingen tom statistikrad vid 0 stjärnor och inget språk', () => {
    renderList([
      project({ stats: { ...alphaStats, stars: 0, language: null } }),
    ]);
    const article = screen
      .getByRole('heading', { name: 'Alpha' })
      .closest('article');
    expect(article?.querySelector('.project-stats')).toBeNull();
  });

  it('visar varken statistik eller kodlänk när repo saknas', () => {
    renderList([withoutRepo]);
    const beta = card('Beta');
    expect(beta.queryByText(/stars?$/)).not.toBeInTheDocument();
    expect(beta.queryByRole('link', { name: /code/i })).not.toBeInTheDocument();
  });

  it('visar demolänk bara när den finns', () => {
    renderList([project(), withoutRepo]);
    expect(card('Beta').getByRole('link', { name: /demo/i })).toHaveAttribute(
      'href',
      'https://beta.example.com',
    );
    expect(
      card('Alpha').queryByRole('link', { name: /demo/i }),
    ).not.toBeInTheDocument();
  });

  it('visar skärmbilden under assetBase när den finns', () => {
    renderList([withoutRepo]);
    expect(
      card('Beta').getByRole('img', { name: 'Beta start page' }),
    ).toHaveAttribute('src', '/base/img/beta.png');
  });

  it('visar dekorativ genererad grafik i språkets färg när skärmbild saknas', () => {
    renderList([project()]);
    const alpha = card('Alpha');
    expect(alpha.queryByRole('img')).not.toBeInTheDocument();
    const art = document.querySelector<HTMLElement>('.project-art');
    expect(art).toHaveAttribute('aria-hidden', 'true');
    expect(art?.style.getPropertyValue('--project-color')).toBe(
      'var(--color-lang-typescript)',
    );
  });

  it('döljer språket och använder neutral färg när language är null', () => {
    renderList([project({ stats: { ...alphaStats, language: null } })]);
    const alpha = card('Alpha');
    expect(
      alpha.queryByText('TypeScript', { selector: '.project-language' }),
    ).not.toBeInTheDocument();
    const art = document.querySelector<HTMLElement>('.project-art');
    expect(art?.style.getPropertyValue('--project-color')).toBe(
      'var(--color-lang-neutral)',
    );
  });

  it('använder neutral färg för ett okänt språk', () => {
    renderList([project({ stats: { ...alphaStats, language: 'Cobol' } })]);
    const art = document.querySelector<HTMLElement>('.project-art');
    expect(art?.style.getPropertyValue('--project-color')).toBe(
      'var(--color-lang-neutral)',
    );
  });

  it('visar featured-projektet först och märkt som featured', () => {
    renderList([withoutRepo, project({ title: 'Gamma', featured: true })]);
    const headings = screen
      .getAllByRole('heading', { level: 3 })
      .map((h) => h.textContent);
    expect(headings).toEqual(['Gamma', 'Beta']);
    expect(card('Gamma').getByText('Featured')).toBeInTheDocument();
    expect(card('Beta').queryByText('Featured')).not.toBeInTheDocument();
  });

  it('läser upp rubriken före "Featured"-märket', () => {
    renderList([project({ title: 'Gamma', featured: true })]);
    const heading = card('Gamma').getByRole('heading', { level: 3 });
    const badge = card('Gamma').getByText('Featured');
    expect(
      heading.compareDocumentPosition(badge) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});
