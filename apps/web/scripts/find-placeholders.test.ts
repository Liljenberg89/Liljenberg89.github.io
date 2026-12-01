import { describe, expect, it } from 'vitest';
import { findPlaceholders } from './find-placeholders.ts';

describe('findPlaceholders', () => {
  it('godkänner data utan exempeltext', () => {
    const data = {
      profile: { name: 'Filip', about: 'Builds things.' },
      projects: [{ title: 'Schema', tech: ['React', 'Node'] }],
      count: 3,
      featured: true,
      missing: null,
    };

    expect(findPlaceholders(data)).toEqual([]);
  });

  it('hittar "TODO" i ett nästlat fält och rapporterar sökvägen', () => {
    const data = { profile: { tagline: 'TODO: write a tagline' } };

    expect(findPlaceholders(data)).toEqual(['content.profile.tagline']);
  });

  it('hittar exempeltext i arrayer med index i sökvägen', () => {
    const data = {
      projects: [
        { title: 'Ok', tech: ['React'] },
        { title: 'Ok', tech: ['React', 'Lorem ipsum'] },
      ],
    };

    expect(findPlaceholders(data)).toEqual(['content.projects[1].tech[1]']);
  });

  it('bryr sig inte om skiftläge', () => {
    const data = { a: 'some todo here', b: 'LOREM', c: 'ToDo', d: 'clean' };

    expect(findPlaceholders(data)).toEqual([
      'content.a',
      'content.b',
      'content.c',
    ]);
  });

  it('rapporterar alla träffar, inte bara den första', () => {
    const data = {
      profile: { tagline: 'TODO' },
      projects: [{ description: 'lorem ipsum dolor' }],
    };

    expect(findPlaceholders(data)).toEqual([
      'content.profile.tagline',
      'content.projects[0].description',
    ]);
  });
});
