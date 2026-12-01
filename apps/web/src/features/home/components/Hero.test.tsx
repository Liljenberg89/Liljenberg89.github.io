import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { content } from '../../../content/content';
import { Hero } from './Hero';

describe('Hero', () => {
  it('ger hero-raderna intro-steg i läsordning: namn, titel, tagline, knappar', () => {
    render(<Hero profile={content.profile} cvHref="/cv.pdf" />);
    const rows = [
      screen.getByRole('heading', { level: 1, name: content.profile.name }),
      screen.getByText(content.profile.title),
      screen.getByText(content.profile.tagline),
      screen.getByRole('link', { name: 'View projects' }).parentElement,
    ];
    expect(rows.map((row) => row?.getAttribute('data-intro'))).toEqual([
      '0',
      '1',
      '2',
      '3',
    ]);
  });

  it('ger inte det dekorativa fältet något intro-steg', () => {
    const { container } = render(
      <Hero profile={content.profile} cvHref="/cv.pdf" />,
    );
    expect(container.querySelectorAll('[data-intro]')).toHaveLength(4);
  });
});
