import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { content } from '../../content/content';
import { HomePage } from './HomePage';

describe('startsidan', () => {
  it('visar namnet som huvudrubrik samt titel och tagline', () => {
    render(<HomePage />);
    expect(
      screen.getByRole('heading', { level: 1, name: content.profile.name }),
    ).toBeInTheDocument();
    expect(screen.getByText(content.profile.title)).toBeInTheDocument();
    expect(screen.getByText(content.profile.tagline)).toBeInTheDocument();
  });

  it('har en CV-länk med download-attribut som pekar på PDF:en under BASE_URL', () => {
    render(<HomePage />);
    const cvLink = screen.getByRole('link', { name: 'Download CV (PDF)' });
    expect(cvLink).toHaveAttribute('download');
    expect(cvLink).toHaveAttribute(
      'href',
      `${import.meta.env.BASE_URL}${content.profile.cvPdfPath}`,
    );
  });

  it('har en länk till projekten', () => {
    render(<HomePage />);
    expect(screen.getByRole('link', { name: 'View projects' })).toHaveAttribute(
      'href',
      '#projects',
    );
  });

  it('har menylänkar som pekar på sektioner som finns', () => {
    const { container } = render(<HomePage />);
    const nav = screen.getByRole('navigation', { name: 'Main' });
    const links = within(nav).getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual([
      'About',
      'Projects',
      'Experience',
      'Skills',
      'Contact',
    ]);
    for (const link of links) {
      const href = link.getAttribute('href') ?? '';
      expect(href).toMatch(/^#/);
      const section = container.querySelector(`section${href}`);
      expect(section, `sektion för ${href}`).not.toBeNull();
    }
  });

  it('har en länk för att hoppa till innehållet som pekar på main', () => {
    render(<HomePage />);
    const skipLink = screen.getByRole('link', { name: 'Skip to content' });
    const target = skipLink.getAttribute('href') ?? '';
    expect(target).toMatch(/^#/);
    expect(screen.getByRole('main')).toHaveAttribute('id', target.slice(1));
  });
});
