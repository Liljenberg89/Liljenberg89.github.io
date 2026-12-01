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

  it('visar en 404-sida för okända sökvägar', async () => {
    renderRoute('/finns-inte');
    expect(
      await screen.findByRole('heading', { name: 'Sidan finns inte' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Till startsidan' }),
    ).toHaveAttribute('href', '/');
  });
});
