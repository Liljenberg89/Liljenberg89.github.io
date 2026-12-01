import { afterEach, describe, expect, it, vi } from 'vitest';
import indexHtml from '../../../index.html?raw';

// The inline script in index.html sets data-theme before React renders, so the
// page never flashes the wrong theme. Run it exactly as it is written there.
function runInlineThemeScript() {
  const match = /<script>([\s\S]*?)<\/script>/.exec(indexHtml);
  if (!match?.[1]) {
    throw new Error('index.html has no inline theme script');
  }
  // Only ever runs our own index.html, never external input.
  new Function(match[1])();
}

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

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

describe('temaskriptet i index.html', () => {
  it('följer systemet när inget val är sparat', () => {
    prefersLight(true);
    runInlineThemeScript();
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');

    prefersLight(false);
    runInlineThemeScript();
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });

  it('använder det sparade valet före systemets', () => {
    prefersLight(true);
    localStorage.setItem('theme', 'dark');
    runInlineThemeScript();
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });

  it('ignorerar ett ogiltigt sparat värde', () => {
    prefersLight(false);
    localStorage.setItem('theme', 'purple');
    runInlineThemeScript();
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });

  it('kastar inget fel när localStorage är otillgängligt', () => {
    prefersLight(true);
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('Access denied', 'SecurityError');
    });
    expect(runInlineThemeScript).not.toThrow();
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  });
});
