import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { content } from './content/content';
import { renderRoute } from './test/render';

describe('appen', () => {
  it('visar startsidan', async () => {
    renderRoute('/');
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: content.profile.name,
      }),
    ).toBeInTheDocument();
  });

  it('visar en engelsk 404-sida för okända sökvägar', async () => {
    renderRoute('/finns-inte');
    expect(
      await screen.findByRole('heading', { name: 'Page not found' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute(
      'href',
      '/',
    );
  });
});
