import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ThemeToggle } from './ThemeToggle';

function prefersLight(matches: boolean) {
  vi.stubGlobal(
    'matchMedia',
    (query: string) =>
      ({
        matches: query === '(prefers-color-scheme: light)' && matches,
        media: query,
      }) as MediaQueryList,
  );
}

function breakLocalStorage() {
  // Same as a browser with storage blocked: just reading the property throws.
  vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
    throw new DOMException('Access denied', 'SecurityError');
  });
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

describe('temaväxlaren', () => {
  it('följer systemets mörka tema när inget val är sparat', () => {
    prefersLight(false);
    render(<ThemeToggle />);
    expect(
      screen.getByRole('button', { name: 'Switch to light theme' }),
    ).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });

  it('följer systemets ljusa tema när inget val är sparat', () => {
    prefersLight(true);
    render(<ThemeToggle />);
    expect(
      screen.getByRole('button', { name: 'Switch to dark theme' }),
    ).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  });

  it('växlar tema, sparar valet och använder det nästa gång', async () => {
    prefersLight(false);
    const user = userEvent.setup();
    const { unmount } = render(<ThemeToggle />);

    await user.click(
      screen.getByRole('button', { name: 'Switch to light theme' }),
    );

    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
    expect(localStorage.getItem('theme')).toBe('light');

    unmount();
    document.documentElement.removeAttribute('data-theme');
    render(<ThemeToggle />);
    expect(
      screen.getByRole('button', { name: 'Switch to dark theme' }),
    ).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  });

  it('ignorerar ett ogiltigt sparat värde', () => {
    prefersLight(true);
    localStorage.setItem('theme', 'purple');
    render(<ThemeToggle />);
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  });

  it('fungerar utan fel när localStorage är otillgängligt', async () => {
    prefersLight(false);
    breakLocalStorage();
    const user = userEvent.setup();
    render(<ThemeToggle />);

    await user.click(
      screen.getByRole('button', { name: 'Switch to light theme' }),
    );

    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
    expect(
      screen.getByRole('button', { name: 'Switch to dark theme' }),
    ).toBeInTheDocument();
  });
});
